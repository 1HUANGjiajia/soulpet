import { CircleAlert, X } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'

export function StorageNotice() {
  const { warning, dismissWarning } = useSoulpet()

  if (!warning) return null

  return (
    <div className='storage-notice' role='status'>
      <CircleAlert className='storage-notice__icon' aria-hidden='true' />
      <p>{warning}</p>
      <button
        type='button'
        className='storage-notice__close'
        onClick={dismissWarning}
        aria-label='关闭本地存储提示'
      >
        <X aria-hidden='true' />
      </button>
    </div>
  )
}
