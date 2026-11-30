import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Commander } from '../api/types'

/**
 * Commander art filling its (relative, overflow-hidden) parent, behind the content, under a brown veil
 * dark enough for parchment text on top. `grey` desaturates it (player out). Content must sit in a
 * `relative` layer to stay above it. Renders nothing if the art fails to load.
 */
export function CommanderBackdrop({
  commander,
  credit = 'text-[0.65rem]',
  tone = 'brown',
}: {
  commander?: Commander | null
  credit?: string
  tone?: 'brown' | 'grey'
}) {
  const { t } = useTranslation()
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  if (!commander || failedUrl === commander.artUrl) return null
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <img
        src={commander.artUrl}
        alt=""
        className={`h-full w-full object-cover ${tone === 'grey' ? 'grayscale' : ''}`}
        onError={() => setFailedUrl(commander.artUrl)}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/78 to-ink/92" />
      {commander.artist && (
        <span className={`absolute right-2 bottom-1 italic text-parchment-2/80 ${credit}`}>{t('commander.artist', { artist: commander.artist })}</span>
      )}
    </div>
  )
}
