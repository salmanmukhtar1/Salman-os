import type { LucideIcon } from 'lucide-react'
import {
  ClipboardPen,
  FolderGit2,
  ScanSearch,
  Settings,
  SquareTerminal,
  User,
} from 'lucide-react'

export interface DesktopApp {
  /** Also the window id: each application has a single window. */
  id: string
  title: string
  icon: LucideIcon
  /** Route that opens the application. Window-only applications have none. */
  path?: string
}

export const apps: readonly DesktopApp[] = [
  { id: 'profile', title: 'PROFILE.EXE', icon: User },
  { id: 'projects', title: 'PROJECTS.EXE', icon: FolderGit2, path: '/projects' },
  { id: 'inspect', title: 'INSPECT.EXE', icon: ScanSearch },
  {
    id: 'registration',
    title: 'REGISTRATION.EXE',
    icon: ClipboardPen,
    path: '/registration',
  },
  { id: 'terminal', title: 'TERMINAL.EXE', icon: SquareTerminal, path: '/terminal' },
  { id: 'settings', title: 'SYSTEM.SETTINGS', icon: Settings },
]
