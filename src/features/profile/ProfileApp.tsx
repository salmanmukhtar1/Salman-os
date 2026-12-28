import type { ReactNode } from 'react'
import { FolderGit2, ScanSearch, SquareTerminal } from 'lucide-react'
import { useAppActions } from '../../components/desktop/useAppWindows'
import { Button, ExternalLink } from '../../components/ui'
import { useAppSelector } from '../../store/hooks'
import shared from '../app.module.css'
import { profile } from './profile'
import styles from './ProfileApp.module.css'

interface SectionProps {
  title: string
  /** Names the section for screen readers, which then list it as a place to jump to. */
  id?: string
  children: ReactNode
}

function Section({ title, id, children }: SectionProps) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h4 id={id}>{title}</h4>
      <div className={shared.stack}>{children}</div>
    </section>
  )
}

function Tags({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <ul className={styles.tags} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function ProfileApp() {
  const { openApp } = useAppActions()
  const repositoryCount = useAppSelector((state) => state.projects.projects.length)

  return (
    <div className={shared.app}>
      <header className={styles.intro}>
        <p className={styles.role}>{profile.role}</p>
        <h3 className={styles.name}>{profile.name}</h3>
        <p className={styles.lead}>
          I build modern web applications with React, Redux and TypeScript.
        </p>
        <div className={shared.actions}>
          <Button variant="primary" onClick={() => openApp('projects')}>
            <FolderGit2 size={16} aria-hidden="true" />
            View projects
          </Button>
          <ExternalLink href={profile.githubUrl}>GitHub profile</ExternalLink>
        </div>
      </header>

      <div>
        <Section title="About">
          <p>
            I am a Computer Scientist. SALMAN.OS is my portfolio, presented as software you can
            use: every window, command and setting here works, and you can try each one.
          </p>
        </Section>

        <Section title="Technical interests">
          <ul className={styles.list}>
            <li>Building modern web applications</li>
            <li>Working with React, Redux and TypeScript</li>
            <li>Exploring other areas of software development</li>
          </ul>
        </Section>

        <Section title="Technologies and tools">
          <p className={shared.secondary}>Working with</p>
          <Tags label="Technologies" items={profile.technologies} />
          <p className={shared.secondary}>Also used to build SALMAN.OS</p>
          <Tags label="Project tools" items={profile.projectTools} />
        </Section>

        <Section title="Learning journey">
          <dl className={styles.journey}>
            <dt>Building</dt>
            <dd>SALMAN.OS, with typed state, keyboard access and layouts for every screen size.</dd>
            <dt>Sharing</dt>
            <dd>{repositoryCount} GitHub repositories, listed in PROJECTS.EXE.</dd>
            <dt>Exploring</dt>
            <dd>Other areas of software development beyond the frontend.</dd>
          </dl>
        </Section>

        <Section title="Look around" id="profile-explore">
          <div className={shared.actions}>
            <Button onClick={() => openApp('inspect')}>
              <ScanSearch size={16} aria-hidden="true" />
              Inspect a project
            </Button>
            <Button onClick={() => openApp('terminal')}>
              <SquareTerminal size={16} aria-hidden="true" />
              Open the terminal
            </Button>
          </div>
        </Section>

        <Section title="Contact" id="profile-contact">
          <p>GitHub is the best place to find me and my work.</p>
          <div className={shared.actions}>
            <ExternalLink href={profile.githubUrl}>
              {profile.githubUrl.replace('https://', '')}
            </ExternalLink>
          </div>
        </Section>
      </div>
    </div>
  )
}
