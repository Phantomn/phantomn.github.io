'use client'

import { useTranslations } from 'next-intl'
import { Pause, Play } from 'lucide-react'
import { setPaused, usePaused } from '@/lib/scene/controls'

export default function PauseButton({ className = '' }: { className?: string }) {
  const t = useTranslations('common')
  const paused = usePaused()
  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-label={paused ? t('resumeMotion') : t('pauseMotion')}
      title={paused ? t('resumeMotion') : t('pauseMotion')}
      className={`focus-ring inline-flex h-11 w-11 items-center justify-center bg-bg text-muted transition-colors hover:text-fg ${className}`}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  )
}
