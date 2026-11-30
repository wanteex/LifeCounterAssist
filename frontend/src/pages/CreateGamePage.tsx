import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { BLITZ_BASE_OPTIONS, LIFE_OPTIONS, MAX_NAME_LENGTH, type Commander, type GameMode } from '../api/types'
import { CommanderPicker } from '../components/CommanderPicker'
import { Button, ErrorBanner, FieldLabel, Input, Segmented, useAction } from '../components/ui'
import { getLastCommander, getLastName } from '../seats'

export function CreateGamePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [name, setName] = useState(getLastName)
  const [startingLife, setStartingLife] = useState<number>(40)
  const [commander, setCommander] = useState<Commander | null>(getLastCommander)
  const [mode, setMode] = useState<GameMode>('Normal')
  const [baseSeconds, setBaseSeconds] = useState<number>(30)
  const [penalty, setPenalty] = useState(false)
  const { busy, error, setError, run } = useAction()

  const trimmed = name.trim()
  const validName = trimmed.length >= 1 && trimmed.length <= MAX_NAME_LENGTH

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!validName) return
    void run(async () => {
      const seat = await api.createGame(trimmed, startingLife, commander, mode, mode === 'Blitz' ? { baseSeconds, penalty } : null)
      navigate(`/parties/${seat.game.id}`, { replace: true })
    })
  }

  return (
    <form className="flex min-h-[calc(100dvh-7rem)] flex-col gap-6" onSubmit={submit}>
      <h1 className="font-display text-[34px] font-black">{t('create.title')}</h1>
      <ErrorBanner code={error} onClose={() => setError(null)} />

      <section className="flex flex-col gap-2.5">
        <FieldLabel htmlFor="create-name">{t('create.yourName')}</FieldLabel>
        <Input id="create-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME_LENGTH} autoComplete="nickname" autoFocus />
      </section>

      <CommanderPicker value={commander} onChange={setCommander} />

      <section className="flex flex-col gap-2.5">
        <FieldLabel>{t('create.startingLife')}</FieldLabel>
        <Segmented label={t('create.startingLife')} options={LIFE_OPTIONS.map((n) => ({ value: n, label: n }))} value={startingLife} onChange={setStartingLife} />
      </section>

      <section className="flex flex-col gap-3">
        <FieldLabel>{t('create.mode')}</FieldLabel>
        <div className="grid grid-cols-2 gap-2">
          {(['Normal', 'Blitz'] as const).map((m) => {
            const on = m === mode
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => setMode(m)}
                className={`flex min-h-[72px] flex-col gap-0.5 rounded px-3 py-2.5 text-left ${
                  on ? 'border-2 border-brass bg-ink-active' : 'border border-rule'
                }`}
              >
                <span className={`font-display text-[19px] ${on ? 'font-bold text-brass' : ''}`}>
                  {t(m === 'Normal' ? 'create.modeNormal' : 'create.modeBlitz')}
                </span>
                <span className={`text-xs ${on ? 'text-parchment-2' : 'text-muted'}`}>
                  {t(m === 'Normal' ? 'create.modeNormalHint' : 'create.modeBlitzHint')}
                </span>
              </button>
            )
          })}
        </div>
        {mode === 'Blitz' && (
          <div className="ml-1 flex flex-col gap-3 border-l border-rule-soft py-1 pl-3.5">
            <span className="text-sm text-parchment-2">{t('create.blitzBase')}</span>
            <Segmented
              label={t('create.blitzBase')}
              options={BLITZ_BASE_OPTIONS.map((n) => ({ value: n, label: n === 60 ? '1 min' : `${n} s` }))}
              value={baseSeconds}
              onChange={setBaseSeconds}
            />
            <p className="text-sm italic text-muted">{t('create.blitzHint')}</p>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" className="h-5.5 w-5.5 accent-brass" checked={penalty} onChange={(e) => setPenalty(e.target.checked)} />
              {t('create.blitzPenalty')}
            </label>
          </div>
        )}
      </section>

      <div className="mt-auto flex flex-col gap-1">
        <Button type="submit" size="lg" disabled={busy || !validName}>
          {t('create.create')}
        </Button>
        <Link to="/" className="flex min-h-11 items-center justify-center text-muted">
          {t('common.back')}
        </Link>
      </div>
    </form>
  )
}
