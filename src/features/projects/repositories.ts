import type { GitHubProject } from '../../store/slices/projectsSlice'

/** Repository links and the Miqyas project profile shown in SALMAN.OS. */
const confirmedNames = ['React', 'JavaScript', 'Typescript', 'CSS', 'HTML', 'Tailwindcss']

export const repositories: GitHubProject[] = [
  {
    id: 'miqyas',
    name: 'Miqyas',
    description:
      'An offline-first Android day planner, built and tested on a real phone. It helps people understand their available time and plan around prayer times, reminders, tasks, and projects.',
    repositoryUrl: 'https://github.com/salmanmukhtar1/miqyas',
    technologies: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Kotlin'],
    imageUrl: '/images/projects/miqyas-today.png',
    imageAlt: 'Miqyas Today screen showing prayer time, available time, and the day timeline.',
    verificationStatus: 'confirmed',
  },
  ...confirmedNames.map((name) => ({
    id: name.toLowerCase(),
    name,
    description: '',
    repositoryUrl: `https://github.com/salmanmukhtar1/${name}`,
    technologies: [],
    verificationStatus: 'confirmed' as const,
  })),
]
