"""Build layered whale assets from the existing companion-whale.webp illustration.

This script is a build-time helper, not part of the app runtime. It segments the
original painting into transparent layers (body/tail/fin), removes the painted
closed eye so the React component can drive real eyes/mouth layers, and repairs
the small areas hidden behind the separated tail/fin. The look, palette and
proportions of the original art are preserved.
"""
from pathlib import Path
import collections
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "client" / "public" / "art"
SRC = ART / "companion-whale.webp"


def smooth_alpha(mask: np.ndarray, radius: float = 2.2) -> np.ndarray:
    image = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8), "L")
    return np.asarray(image.filter(ImageFilter.GaussianBlur(radius))).astype(np.float32) / 255.0


def largest_components(mask: np.ndarray, minimum: int) -> np.ndarray:
    visited = np.zeros_like(mask, dtype=bool)
    kept = np.zeros_like(mask, dtype=bool)
    h, w = mask.shape
    for y in range(h):
        for x in range(w):
            if not mask[y, x] or visited[y, x]:
                continue
            queue = collections.deque([(y, x)])
            visited[y, x] = True
            pixels = []
            while queue:
                cy, cx = queue.popleft()
                pixels.append((cy, cx))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not visited[ny, nx]:
                        visited[ny, nx] = True
                        queue.append((ny, nx))
            if len(pixels) >= minimum:
                for py, px in pixels:
                    kept[py, px] = True
    return kept


def diffuse_fill(rgb: np.ndarray, mask: np.ndarray, iterations: int) -> np.ndarray:
    filled = rgb.copy()
    blurred = np.asarray(
        Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(24))
    ).astype(np.float32)
    filled[mask] = blurred[mask]
    for _ in range(iterations):
        average = (
            np.roll(filled, 1, 0)
            + np.roll(filled, -1, 0)
            + np.roll(filled, 1, 1)
            + np.roll(filled, -1, 1)
        ) / 4.0
        filled[mask] = average[mask]
    return filled


def main() -> None:
    image = Image.open(SRC).convert("RGB")
    rgb = np.asarray(image).astype(np.float32)
    h, w = rgb.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    luminance = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]

    # 1. Separate the bright whale (and its glowing ornaments) from the navy sky.
    mask = Image.fromarray(((luminance > 62) * 255).astype(np.uint8), "L")
    mask = mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(7))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(21)).filter(
        ImageFilter.MinFilter(21)
    )
    mask = largest_components(np.asarray(mask) > 128, 2000)
    alpha = smooth_alpha(mask.astype(np.float32), 2.2)

    # 2. Remove the painted closed eye; React draws an independent animated eye.
    eye_u = (xx - 450) * math.cos(math.radians(-10)) + (yy - 662) * math.sin(math.radians(-10))
    eye_v = -(xx - 450) * math.sin(math.radians(-10)) + (yy - 662) * math.cos(math.radians(-10))
    eye_mask = ((eye_u / 100) ** 2 + (eye_v / 52) ** 2) < 1
    eye_mask |= (((xx - 470) / 125) ** 2 + ((yy - 690) / 38) ** 2) < 1
    eye_mask |= (((xx - 450) / 115) ** 2 + ((yy - 625) / 28) ** 2) < 1
    rgb = diffuse_fill(rgb, eye_mask, 1500)

    # 3. Tail layer: flukes + upper lobe, with a 30px overlap kept on the body.
    tail_keep = ((xx >= 985) | ((xx >= 895) & (yy < 560))).astype(np.float32)
    tail_remove_from_body = ((xx >= 1015) | ((xx >= 895) & (yy < 560))).astype(np.float32)

    # 4. Fin layer: lower flipper with a feathered root; the body keeps the upper root.
    fin_polygon = [
        (505, 840), (560, 800), (650, 795), (730, 825), (765, 895),
        (782, 980), (802, 1070), (797, 1120), (765, 1145), (725, 1130),
        (660, 1085), (600, 1005), (555, 935), (515, 880),
    ]
    fin_mask_image = Image.new("L", (w, h), 0)
    ImageDraw.Draw(fin_mask_image).polygon(fin_polygon, fill=255)
    fin_polygon_mask = np.asarray(fin_mask_image.filter(ImageFilter.GaussianBlur(3))).astype(
        np.float32
    ) / 255.0
    fin_keep = fin_polygon_mask * np.clip((yy - 840) / 95.0, 0, 1)
    fin_remove_from_body = fin_polygon_mask * (yy >= 935)

    # 5. Approximate belly/skin hidden behind the removed lower flipper.
    belly_polygon = [(500, 840), (745, 850), (810, 880), (815, 940), (760, 950), (650, 970), (560, 960), (500, 905)]
    belly_image = Image.new("L", (w, h), 0)
    ImageDraw.Draw(belly_image).polygon(belly_polygon, fill=255)
    belly_mask = np.asarray(belly_image.filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255.0
    fill_mask = (fin_remove_from_body > 0.1) & (belly_mask > 0.1)
    rgb = diffuse_fill(rgb, fill_mask, 900)
    soft_fill = smooth_alpha(fill_mask.astype(np.float32), 4)

    body_alpha = alpha * (1 - tail_remove_from_body) * (1 - fin_remove_from_body)
    body_alpha = np.maximum(body_alpha, soft_fill)

    def rgba(source: np.ndarray, layer_alpha: np.ndarray) -> Image.Image:
        return Image.fromarray(
            np.dstack([np.clip(source, 0, 255), np.clip(layer_alpha, 0, 1) * 255]).astype(np.uint8),
            "RGBA",
        )

    rgba(rgb, alpha).save(ART / "pet-whale.webp", quality=92, method=6)
    rgba(rgb, body_alpha).save(ART / "pet-whale-body.webp", quality=92, method=6)
    rgba(rgb, alpha * tail_keep).save(ART / "pet-whale-tail.webp", quality=92, method=6)
    rgba(rgb, alpha * fin_keep).save(ART / "pet-whale-fin.webp", quality=92, method=6)
    print("pet whale layers written to", ART)


if __name__ == "__main__":
    main()
