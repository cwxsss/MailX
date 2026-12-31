import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useDelayedFlag } from '@/hooks/use-delayed-flag'

type Frame = { pane: string; scope: string; children: ReactNode }

/** Keep the outgoing pane visible only during a short, same-mailbox handoff.
 * The incoming pane mounts immediately, including its normal slow-load fallback.
 * Never put the previous rows in the new query's cache or selection model. */
export function GroupListPane({ pane, scope, pending, hasRows, direction, reduceMotion, children }: Frame & {
  pending: boolean
  hasRows: boolean
  direction: 'forward' | 'back' | null
  reduceMotion: boolean
}) {
  const [last, setLast] = useState<Frame | null>(null)
  const incoming = useRef<HTMLDivElement>(null)
  const switching = (pending || hasRows) && !!direction && last !== null && last.scope === scope && last.pane !== pane
  const slow = useDelayedFlag(switching, 350, 0)
  const hold = switching && !slow
  if (!hold && !pending && last?.children !== children) setLast({ pane, scope, children })
  if (pending && !hold && last) setLast(null)

  // A resolved query can still have an empty viewport for a frame. Keep the
  // next pane measurable and reveal it only once the virtualizer mounted rows.
  useLayoutEffect(() => {
    if (!hold || pending) return
    let frame = requestAnimationFrame(reveal)
    function reveal() {
      if (incoming.current?.querySelector('[data-slot="email-rows"] [data-index]')) {
        setLast(null)
      } else {
        frame = requestAnimationFrame(reveal)
      }
    }
    return () => cancelAnimationFrame(frame)
  }, [hold, pending, pane, scope])

  return (
    <div className="relative h-full min-h-0 overflow-hidden">
      {hold && (
        <div key={last.pane} className="absolute inset-0" inert aria-hidden>
          {last.children}
        </div>
      )}
      <div
        ref={incoming}
        key={pane}
        data-slot="list-pane"
        data-group-enter={direction === 'forward' && !reduceMotion && !pending && !hold || undefined}
        className="h-full min-h-0"
        style={hold ? { visibility: 'hidden' } : undefined}
        inert={hold || undefined}
      >
        {children}
      </div>
    </div>
  )
}
