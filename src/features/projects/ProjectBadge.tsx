import { Badge } from '../../components/ui'
import type { GitHubProject } from '../../store/slices/projectsSlice'

export function ProjectBadge({ status }: { status: GitHubProject['verificationStatus'] }) {
  return status === 'confirmed' ? (
    <Badge status="success">Confirmed</Badge>
  ) : (
    <Badge status="warning">Unidentified</Badge>
  )
}
