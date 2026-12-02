import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { MAX_NAME_LENGTH, type Commander } from '../api/types'
import { CommanderPicker } from '../components/CommanderPicker'
import { Button, ErrorBanner, FieldLabel, Input, useAction } from '../components/ui'
import { getLastCommander, getLastName } from '../seats'

export function CreateGamePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [name, setName] = useState(getLastName)
  const [commander, setCommander] = useState<Commander | null>(getLastCommander)
  const { busy, error, setError, run } = useAction()

  const trimmed = name.trim()
  const validName = trimmed.length >= 1 && trimmed.length <= MAX_NAME_LENGTH

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!validName) return
    void run(async () => {
      const seat = await api.createGame(trimmed, 40, commander)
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

      <p className="text-sm italic text-muted">{t('create.settingsLater')}</p>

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
