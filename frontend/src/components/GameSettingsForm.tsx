import { useTranslation } from 'react-i18next'
import { BLITZ_BASE_OPTIONS, LIFE_OPTIONS, type GameSettings, type GameState } from '../api/types'
import { FieldLabel, Segmented } from './ui'

/** Current settings of a game, in the shape the host edits. */
export function settingsOf(game: GameState): GameSettings {
  return {
    startingLife: game.startingLife,
    mode: game.mode,
    blitz: game.blitz ?? null,
    treachery: game.treachery ?? null,
    planechase: game.planechaseEnabled ?? false,
  }
}

function Check({ checked, disabled, onChange, label, hint }: { checked: boolean; disabled?: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex min-h-11 items-start gap-3">
      <input type="checkbox" className="mt-1 h-5.5 w-5.5 shrink-0 accent-brass" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="flex flex-col">
        <span className="font-display text-[17px]">{label}</span>
        {hint && <span className="text-sm italic text-muted">{hint}</span>}
      </span>
    </label>
  )
}

/** Life, mode, Blitz, Treachery and Planechase settings; the host edits them in the lobby. */
export function GameSettingsForm({ value, onChange, disabled = false }: { value: GameSettings; onChange: (next: GameSettings) => void; disabled?: boolean }) {
  const { t } = useTranslation()
  const blitz = value.blitz ?? { baseSeconds: 30, penalty: false }
  const set = (patch: Partial<GameSettings>) => onChange({ ...value, ...patch })

  return (
    <fieldset disabled={disabled} className="flex flex-col gap-5">
      <section className="flex flex-col gap-2.5">
        <FieldLabel>{t('create.startingLife')}</FieldLabel>
        <Segmented
          label={t('create.startingLife')}
          options={LIFE_OPTIONS.map((n) => ({ value: n, label: n }))}
          value={value.startingLife}
          onChange={(startingLife) => set({ startingLife })}
        />
      </section>

      <section className="flex flex-col gap-3">
        <FieldLabel>{t('create.mode')}</FieldLabel>
        <div className="grid grid-cols-2 gap-2">
          {(['Normal', 'Blitz'] as const).map((m) => {
            const on = m === value.mode
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => set({ mode: m, blitz: m === 'Blitz' ? blitz : null })}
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
        {value.mode === 'Blitz' && (
          <div className="ml-1 flex flex-col gap-3 border-l border-rule-soft py-1 pl-3.5">
            <span className="text-sm text-parchment-2">{t('create.blitzBase')}</span>
            <Segmented
              label={t('create.blitzBase')}
              options={BLITZ_BASE_OPTIONS.map((n) => ({ value: n, label: n === 60 ? '1 min' : `${n} s` }))}
              value={blitz.baseSeconds}
              onChange={(baseSeconds) => set({ blitz: { ...blitz, baseSeconds } })}
            />
            <p className="text-sm italic text-muted">{t('create.blitzHint')}</p>
            <Check checked={blitz.penalty} onChange={(penalty) => set({ blitz: { ...blitz, penalty } })} label={t('create.blitzPenalty')} />
          </div>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <FieldLabel>{t('treachery.variant')}</FieldLabel>
        <Check
          checked={value.treachery !== null}
          onChange={(on) => set({ treachery: on ? { withPowers: true } : null })}
          label={t('treachery.enable')}
          hint={t('treachery.enableHint')}
        />
        {value.treachery && (
          <div className="ml-1 border-l border-rule-soft pl-3.5">
            <Check
              checked={value.treachery.withPowers}
              onChange={(withPowers) => set({ treachery: { withPowers } })}
              label={t('treachery.powers')}
              hint={t('treachery.powersHint')}
            />
          </div>
        )}
        <Check
          checked={value.planechase}
          onChange={(planechase) => set({ planechase })}
          label={t('planechase.enable')}
          hint={t('planechase.enableHint')}
        />
      </section>
    </fieldset>
  )
}
