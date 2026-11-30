import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconClose } from './Icons'

/** Bottom sheet dialog, mobile friendly. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-[14px] border-t border-rule bg-ink-raised p-0 text-parchment backdrop:bg-ink-deep/85 sm:mx-auto sm:mb-auto sm:max-w-lg sm:rounded-[14px] sm:border"
    >
      <div className="sticky top-0 bg-ink-raised px-5 pt-2.5 pb-2">
        <div aria-hidden className="mx-auto mb-3 h-1 w-11 rounded-full bg-rule" />
        <div className="flex items-center justify-between gap-3">
          <h2 className="min-w-0 truncate font-display text-2xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('game.close')} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center text-muted">
            <IconClose width={20} height={20} />
          </button>
        </div>
      </div>
      <div className="px-5 pb-6">{children}</div>
    </dialog>
  )
}
