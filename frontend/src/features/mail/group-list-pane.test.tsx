import { render, screen, waitFor } from '@/test/render'
import { expect, it } from 'vitest'
import { GroupListPane } from './group-list-pane'

function frame(pane: string, scope: string, row?: string) {
  return (
    <GroupListPane pane={pane} scope={scope} pending={false} hasRows direction="forward" reduceMotion={false}>
      <div data-slot="email-rows">{row && <div data-index="0">{row}</div>}</div>
    </GroupListPane>
  )
}

it('keeps the last painted pane until a virtual row exists, even after the query resolves', async () => {
  const { rerender } = render(frame('base', 'account', 'Inbox row'))
  rerender(frame('alice', 'account'))
  expect(screen.getByText('Inbox row')).toBeVisible()
  expect(screen.getByText('Inbox row').closest('[inert]')).not.toBeNull()
  rerender(frame('bob', 'account', 'Bob row'))
  await waitFor(() => expect(screen.getByText('Bob row')).toBeVisible())
  expect(screen.queryByText('Inbox row')).toBeNull()
})

it('never carries a previous mailbox across source changes', () => {
  const { rerender } = render(frame('base', 'first', 'Old mailbox'))
  rerender(frame('alice', 'second'))
  expect(screen.queryByText('Old mailbox')).toBeNull()
})
