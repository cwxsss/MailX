import { useState, type ReactNode } from 'react'
import { useDelayedFlag } from '@/hooks/use-delayed-flag'

type Frame = { pane: string; scope: string; children: ReactNode }

/** Keep the outgoing pane visible only during a short, same-mailbox handoff.
 * The incoming pane mounts immediately, including its normal slow-load fallback.
 * Never put the previous rows in the new query's cache or selection model. */
export function GroupListPane({ pane, scope, pending, direction, reduceMotion, children }: Frame & {
  pending: boolean
  direction: 'forward' | 'back' | null
  reduceMotion: boolean
}) {
  const [last, setLast] = useState<Frame | null>(null)
  const switching = pending && !!direction && last !== null && last.scope === scope && last.pane !== pane
  const slow = useDelayedFlag(switching, 180, 0)
  const hold = switching && !slow
  if (!pending && last?.children !== children) setLast({ pane, scope, children })
  if (pending && !hold && last) setLast(null)

  return (
    <div className="relative h-full min-h-0 overflow-hidden">
      {hold && (
        <div key={last.pane} className="absolute inset-0" inert aria-hidden>
          {last.children}
        </div>
      )}
      <div
        key={pane}
        data-slot="list-pane"
        data-group-enter={direction === 'forward' && !reduceMotion && !pending || undefined}
        className="h-full min-h-0"
        hidden={hold}
      >
        {children}
      </div>
    </div>
  )
}
