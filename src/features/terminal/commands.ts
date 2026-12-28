import { apps } from '../../components/desktop/apps'
import type { GitHubProject } from '../../store/slices/projectsSlice'
import type { SettingsPreferences } from '../../store/slices/settingsSlice'
import { preferenceOptions } from '../../store/slices/settingsSlice'
import { profile } from '../profile/profile'

type Theme = SettingsPreferences['theme']

export interface CommandContext {
  projects: readonly GitHubProject[]
  theme: Theme
}

/** What a command asks the terminal to do. Commands only ever return data. */
export type CommandResult =
  | { type: 'output' | 'error'; text: string }
  | { type: 'theme'; theme: Theme; text: string }
  | { type: 'clear' }

interface Command {
  usage?: string
  description: string
  run: (context: CommandContext, argument: string | undefined) => CommandResult
}

const output = (...lines: string[]): CommandResult => ({ type: 'output', text: lines.join('\n') })

const themeNames = preferenceOptions.theme.join(', ')

/** The complete allowlist. A Map, so names like "constructor" never match. */
const commands: ReadonlyMap<string, Command> = new Map<string, Command>([
  [
    'help',
    {
      description: 'List the available commands',
      run: () =>
        output(
          'Available commands:',
          ...[...commands].map(
            ([name, command]) => `  ${(command.usage ?? name).padEnd(14)}${command.description}`,
          ),
        ),
    },
  ],
  [
    'whoami',
    { description: 'Show who this portfolio belongs to', run: () => output(`${profile.name}, ${profile.role}`) },
  ],
  [
    'ls',
    { description: 'List the applications', run: () => output(...apps.map((app) => app.title)) },
  ],
  [
    'skills',
    {
      description: 'List technologies',
      run: () =>
        output(
          `Working with: ${profile.technologies.join(', ')}`,
          `Used to build SALMAN.OS: ${profile.projectTools.join(', ')}`,
        ),
    },
  ],
  [
    'repos',
    {
      description: 'List the confirmed GitHub repositories',
      run: ({ projects }) =>
        projects.length === 0
          ? output('No repositories are loaded.')
          : output(...projects.map(({ name, repositoryUrl }) => `${name.padEnd(14)}${repositoryUrl}`)),
    },
  ],
  ['contact', { description: 'Show contact information', run: () => output(`GitHub: ${profile.githubUrl}`) }],
  [
    'theme',
    {
      usage: 'theme [name]',
      description: `Show or change the theme (${themeNames})`,
      run: ({ theme }, argument) => {
        if (argument === undefined) {
          return output(`Current theme: ${theme}`, `Available themes: ${themeNames}`)
        }
        const next = preferenceOptions.theme.find((name) => name === argument.toLowerCase())
        return next
          ? { type: 'theme', theme: next, text: `Theme changed to ${next}.` }
          : { type: 'error', text: `Unknown theme "${argument}". Available themes: ${themeNames}` }
      },
    },
  ],
  ['clear', { description: 'Clear the terminal', run: () => ({ type: 'clear' }) }],
])

/** Looks the input up in the allowlist. Nothing typed here is ever executed. */
export function runCommand(input: string, context: CommandContext): CommandResult {
  const [name, ...args] = input.trim().split(/\s+/)
  const command = commands.get(name.toLowerCase())
  if (!command) {
    return { type: 'error', text: 'Command not found. Type "help" for available commands.' }
  }
  if (args.length > (command.usage ? 1 : 0)) {
    return { type: 'error', text: `Too many arguments. Usage: ${command.usage ?? name.toLowerCase()}` }
  }
  return command.run(context, args[0])
}
