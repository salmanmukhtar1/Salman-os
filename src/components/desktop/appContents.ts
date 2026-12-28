import type { ComponentType } from 'react'
import { InspectApp } from '../../features/inspect/InspectApp'
import { ProfileApp } from '../../features/profile/ProfileApp'
import { ProjectsApp } from '../../features/projects/ProjectsApp'
import { RegistrationApp } from '../../features/registration/RegistrationApp'
import { SettingsApp } from '../../features/settings/SettingsApp'
import { TerminalApp } from '../../features/terminal/TerminalApp'

/** Kept apart from the app list, so applications can import that list themselves. */
export const appContents: Record<string, ComponentType> = {
  profile: ProfileApp,
  projects: ProjectsApp,
  inspect: InspectApp,
  registration: RegistrationApp,
  terminal: TerminalApp,
  settings: SettingsApp,
}
