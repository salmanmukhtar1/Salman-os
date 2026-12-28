import type { LucideIcon } from 'lucide-react'
import { AppWindow, FolderGit2, Monitor, Palette } from 'lucide-react'
import type { GitHubProject } from '../../store/slices/projectsSlice'
import type { SettingsPreferences } from '../../store/slices/settingsSlice'
import { preferenceOptions } from '../../store/slices/settingsSlice'
import { apps } from './apps'

type Theme = SettingsPreferences['theme']

export type PaletteAction =
  | { type: 'app'; id: string }
  | { type: 'project'; id: string }
  | { type: 'theme'; theme: Theme }
  | { type: 'next-window' }
  | { type: 'desktop' }

export interface PaletteCommand {
  id: string
  label: string
  kind: string
  icon: LucideIcon
  action: PaletteAction
}

interface PaletteContext {
  projects: readonly GitHubProject[]
  theme: Theme
  /** Whether any window is showing, so "Show desktop" would do something. */
  hasVisibleWindow: boolean
  /** Whether another open window, minimized or not, could come to the front. */
  hasOtherWindow: boolean
}

/**
 * Commands matching every word typed. An empty query lists only applications
 * and window actions, to keep the first view short.
 */
export function findCommands(query: string, context: PaletteContext): PaletteCommand[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)

  const commands: PaletteCommand[] = apps.map(({ id, title, icon }) => ({
    id: `app-${id}`,
    label: title,
    kind: 'Application',
    icon,
    action: { type: 'app', id },
  }))
  if (words.length > 0) {
    for (const { id, name } of context.projects) {
      commands.push({
        id: `project-${id}`,
        label: name,
        kind: 'Repository',
        icon: FolderGit2,
        action: { type: 'project', id },
      })
    }
    for (const theme of preferenceOptions.theme) {
      if (theme === context.theme) continue
      commands.push({
        id: `theme-${theme}`,
        label: `Use ${theme} theme`,
        kind: 'Setting',
        icon: Palette,
        action: { type: 'theme', theme },
      })
    }
  }
  if (context.hasOtherWindow) {
    commands.push({
      id: 'next-window',
      label: 'Next window',
      kind: 'Action',
      icon: AppWindow,
      action: { type: 'next-window' },
    })
  }
  if (context.hasVisibleWindow) {
    commands.push({
      id: 'show-desktop',
      label: 'Show desktop',
      kind: 'Action',
      icon: Monitor,
      action: { type: 'desktop' },
    })
  }

  return commands.filter(({ label, kind }) => {
    const text = `${label} ${kind}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
