import dotenv from 'dotenv'
import { createApp } from './app.js'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true })

const port = Number(process.env.PORT) || 8787
const host = process.env.HOST || '127.0.0.1'
const apiKey = process.env.DEEPSEEK_API_KEY || ''
const baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'
const model = process.env.DEEPSEEK_MODEL || 'deepseek-flash'
const rateLimitMax = Math.max(1, Number(process.env.AI_RATE_LIMIT) || 20)
const rateLimitWindowMs = Math.max(1, Number(process.env.AI_RATE_WINDOW_MINUTES) || 10) * 60 * 1000

const app = createApp({
  apiKey,
  baseUrl,
  model,
  rateLimitMax,
  rateLimitWindowMs,
  clientDist: path.resolve(__dirname, '../../client/dist'),
})

const server = app.listen(port, host, () => {
  console.log(`[soulpet-api] listening on http://${host}:${port}`)
  console.log(
    `[soulpet-api] DeepSeek ${apiKey.trim() ? 'configured' : 'not configured (set DEEPSEEK_API_KEY in server/.env)'} · model=${model}`,
  )
})

function shutdown(signal) {
  console.log(`[soulpet-api] ${signal} received, closing.`)
  server.close(() => process.exit(0))
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
