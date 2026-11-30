import { useCallback, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { errorCode } from '../api/client'
import { IconClose } from './Icons'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'bg-brass text-ink hover:brightness-110',
  secondary: 'border border-rule bg-transparent text-parchment hover:bg-ink-raised',
  danger: 'border border-ember bg-transparent text-ember hover:bg-ember/10',
  ghost: 'bg-transparent text-muted hover:text-parchment',
}

/** Grimoire button: brass for the main action, outlined otherwise. `lg` is for the main action of a page. */
export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'md' | 'lg' }) {
  return (
    <button
      type="button"
      className={`rounded px-4 font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 ${
        size === 'lg' ? 'min-h-14 text-[17px]' : 'min-h-11'
      } ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

/** Bordered inset box. */
export function Card({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-md border border-rule-soft bg-ink-raised p-4 ${className}`}>
      {title && <h2 className="mb-3 font-display text-xl font-bold text-parchment">{title}</h2>}
      {children}
    </section>
  )
}

/** Small uppercase label between two hairlines: ─── label ─── */
export function SectionRule({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-muted ${className}`}>
      <span aria-hidden className="h-px flex-1 bg-rule-soft" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-rule-soft" />
    </div>
  )
}

/** Small uppercase field label. */
export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  const cls = 'text-xs uppercase tracking-[0.18em] text-muted'
  return htmlFor ? (
    <label htmlFor={htmlFor} className={cls}>
      {children}
    </label>
  ) : (
    <span className={cls}>{children}</span>
  )
}

/** One choice among a few, shown as a bordered row; the chosen one is brass. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  label?: string
}) {
  return (
    <div role="group" aria-label={label} className="flex overflow-hidden rounded border border-rule">
      {options.map((o, i) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-12 flex-1 font-display text-xl ${i > 0 ? 'border-l border-rule' : ''} ${
            o.value === value ? 'bg-brass font-bold text-ink' : 'text-parchment'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`min-h-12 w-full rounded border border-rule bg-ink-raised px-3.5 font-display text-xl text-parchment placeholder:font-sans placeholder:text-base placeholder:text-muted focus:border-brass focus:outline-none ${props.className ?? ''}`}
    />
  )
}

export function ErrorBanner({ code, onClose }: { code: string | null; onClose?: () => void }) {
  const { t } = useTranslation()
  if (!code) return null
  return (
    <div role="alert" className="flex items-start justify-between gap-2 rounded-md border border-ember bg-ink-raised px-3 py-2 text-sm text-parchment">
      <span>{t(`errors.${code}`, { defaultValue: t('errors.unexpected_error') })}</span>
      {onClose && (
        <button type="button" aria-label={t('game.close')} onClick={onClose} className="-m-2 p-2 text-muted">
          <IconClose width={16} height={16} />
        </button>
      )}
    </div>
  )
}

export function Spinner() {
  const { t } = useTranslation()
  return <p className="p-6 text-center italic text-muted">{t('common.loading')}</p>
}

/** Wraps async actions with a busy flag and a translated error code. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true)
    setError(null)
    try {
      return await action()
    } catch (e) {
      setError(errorCode(e))
      return undefined
    } finally {
      setBusy(false)
    }
  }, [])
  return { busy, error, setError, run }
}

const manaColors: Record<string, string> = {
  W: 'bg-amber-100',
  U: 'bg-sky-500',
  B: 'bg-slate-950 ring-1 ring-slate-500',
  R: 'bg-rose-600',
  G: 'bg-emerald-600',
}

export function ColorIdentity({ colors }: { colors?: string }) {
  if (!colors) return null
  return (
    <span className="inline-flex gap-1" aria-label={colors}>
      {colors.split('').map((c) => (
        <span key={c} className={`inline-block h-3 w-3 rounded-full ${manaColors[c] ?? 'bg-slate-400'}`} />
      ))}
    </span>
  )
}
