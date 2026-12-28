import { Button, LinkButton } from '../components/ui'
import { PageLayout } from './PageLayout'

export function NotFoundPage() {
  return (
    <PageLayout title="404" actions={<LinkButton to="/">Back to desktop</LinkButton>}>
      <p>Page not found.</p>
    </PageLayout>
  )
}

/** Last resort, when the desktop itself fails. Reloading resets everything in memory. */
export function FailurePage() {
  return (
    <PageLayout
      title="Something went wrong"
      actions={<Button onClick={() => window.location.assign('/')}>Restart SALMAN.OS</Button>}
    >
      <p>SALMAN.OS stopped unexpectedly. Saved settings and registrations are not affected.</p>
    </PageLayout>
  )
}
