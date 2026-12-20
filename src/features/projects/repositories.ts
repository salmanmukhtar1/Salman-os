import type { GitHubProject } from '../../store/slices/projectsSlice'

/**
 * The confirmed inventory in docs/PHASE_1_REPOSITORY_INVENTORY.md.
 * Only names and URLs are verified. Descriptions and technologies stay empty
 * until the owner confirms them; do not infer them from the names.
 */
const confirmedNames = ['React', 'JavaScript', 'Typescript', 'CSS', 'HTML', 'Tailwindcss']

export const repositories: GitHubProject[] = confirmedNames.map((name) => ({
  id: name.toLowerCase(),
  name,
  description: '',
  repositoryUrl: `https://github.com/salmanmukhtar1/${name}`,
  technologies: [],
  verificationStatus: 'confirmed',
}))
