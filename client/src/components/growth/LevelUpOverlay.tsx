import { useSoulpet } from '@/app/useSoulpet'
import { BrandMark } from '@/components/brand/BrandMark'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { GROWTH_STAGES } from '@/lib/growth'

function stageFor(level: number) {
  const index = Math.min(Math.max(level, 1), GROWTH_STAGES.length) - 1
  return GROWTH_STAGES[index]
}

/**
 * 等级提升时只出现一次的成长动画。它只是把「一起待过的时间」轻轻说出来，
 * 不催促、不扣分，也不要求连续记录。
 */
export function LevelUpOverlay() {
  const { levelUp, dismissLevelUp } = useSoulpet()
  if (!levelUp) return null

  const toStage = stageFor(levelUp.to)
  const fromStage = stageFor(levelUp.from)

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) dismissLevelUp()
      }}
    >
      <DialogContent className='dialog-content--dark level-up-dialog' showCloseButton={false}>
        <div className='level-up'>
          <div className='level-up__sky' aria-hidden='true'>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>

          <span className='level-up__crest' aria-hidden='true'>
            <BrandMark />
          </span>

          <p className='level-up__kicker'>
            月潮往上涨了一点 <em>a new tide</em>
          </p>

          <DialogHeader>
            <DialogTitle>
              <span className='level-up__level'>Lv.{String(levelUp.to).padStart(2, '0')}</span>
              {toStage.name}
            </DialogTitle>
            <DialogDescription>
              棉花糖从「{fromStage.name}」游进了「{toStage.name}」。{toStage.note}
              这不是必须完成的进度，只是你们一起待过的证据。
            </DialogDescription>
          </DialogHeader>

          <div className='level-up__constellation' aria-hidden='true'>
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>

          <DialogFooter>
            <Button variant='moon' size='lg' onClick={dismissLevelUp}>
              继续一起往前游
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
