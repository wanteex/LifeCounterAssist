import { useLayoutEffect, useRef, useState } from 'react'
import type { PlanarRoll, PlanarState } from '../api/types'
import { ROLL_MS } from '../planechase/timing'

interface PlanarView {
  cardId: string
  lastRoll: PlanarRoll | null
  /** A roll is still tumbling on the room screen. */
  rolling: boolean
}

/** The plane and last roll a phone should show: after a new roll, the previous ones stay up while the die rolls
 * on the room screen, so the phone does not give the result away first. */
export function useHeldPlanar(planar: PlanarState | null | undefined): PlanarView | null {
  const live = planar ? { cardId: planar.currentCardId, lastRoll: planar.lastRoll ?? null } : null
  const number = live?.lastRoll?.number ?? 0
  const seen = useRef(number)
  const shown = useRef(live)
  const [held, setHeld] = useState<typeof live>(null)

  // Layout effects: the new result must never be painted before it is held back.
  useLayoutEffect(() => {
    if (number <= seen.current) return
    seen.current = number
    setHeld(shown.current)
    const id = window.setTimeout(() => setHeld(null), ROLL_MS)
    return () => window.clearTimeout(id)
  }, [number])
  useLayoutEffect(() => {
    if (!held) shown.current = live
  })

  if (!live) return null
  return held ? { ...held, rolling: true } : { ...live, rolling: false }
}
