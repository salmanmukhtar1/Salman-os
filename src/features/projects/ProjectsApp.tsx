import { useRef, useState } from 'react'
import { ArrowLeft, CircleX, FolderGit2, ScanSearch, SearchX } from 'lucide-react'
import {
  Button,
  EmptyState,
  ExternalLink,
  Field,
  Input,
  LinkButton,
  Loading,
} from '../../components/ui'
import { useAppSelector } from '../../store/hooks'
import type { GitHubProject } from '../../store/slices/projectsSlice'
import shared from '../app.module.css'
import { ProjectBadge } from './ProjectBadge'
import styles from './ProjectsApp.module.css'
import { useWindowProject } from './useWindowProject'

/** "owner/name", read from the repository's own URL. */
const repositoryPath = (project: GitHubProject) => new URL(project.repositoryUrl).pathname.slice(1)

function ProjectRow({ project }: { project: GitHubProject }) {
  return (
    <article className={styles.row}>
      {project.imageUrl && (
        <img className={styles.thumbnail} src={project.imageUrl} alt={project.imageAlt ?? ''} />
      )}
      <div className={styles.names}>
        <h4>{project.name}</h4>
        <p className={styles.path}>{repositoryPath(project)}</p>
        {project.description && <p className={styles.description}>{project.description}</p>}
      </div>
      <ProjectBadge status={project.verificationStatus} />
      <div className={styles.rowActions}>
        <LinkButton to={`/projects/${project.id}`}>
          Details<span className="visually-hidden"> for {project.name}</span>
        </LinkButton>
        <ExternalLink href={project.repositoryUrl} variant="ghost">
          GitHub<span className="visually-hidden"> repository {project.name}</span>
        </ExternalLink>
      </div>
    </article>
  )
}

interface InventoryProps {
  projects: GitHubProject[]
  query: string
  onQueryChange: (query: string) => void
}

function Inventory({ projects, query, onQueryChange }: InventoryProps) {
  const searchInput = useRef<HTMLInputElement>(null)
  const search = query.trim().toLowerCase()
  const matches = projects.filter((project) =>
    repositoryPath(project).toLowerCase().includes(search),
  )

  return (
    <div className={shared.app}>
      <div className={shared.stack}>
        <h3>Projects and repositories</h3>
        <p className={shared.secondary}>
          A selection of my work and verified repository links. This list is maintained in the portfolio.
        </p>
      </div>
      <Field label="Search repositories">
        {(control) => (
          <Input
            {...control}
            ref={searchInput}
            type="search"
            value={query}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        )}
      </Field>
      <p role="status" className={shared.secondary}>
        Showing {matches.length} of {projects.length} repositories
      </p>
      {matches.length > 0 ? (
        <ul className={styles.list}>
          {matches.map((project) => (
            <li key={project.id}>
              <ProjectRow project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={SearchX}
          title={`No repository matches "${query.trim()}"`}
          action={
            <Button
              onClick={() => {
                onQueryChange('')
                searchInput.current!.focus() // this button is about to disappear
              }}
            >
              Clear search
            </Button>
          }
        />
      )}
    </div>
  )
}

function ProjectDetails({ project }: { project: GitHubProject }) {
  return (
    <div className={shared.app}>
      <div>
        <LinkButton to="/projects" variant="ghost" className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to projects
        </LinkButton>
      </div>
      <div className={shared.stack}>
        <div className={styles.heading}>
          <h3>{project.name}</h3>
          <ProjectBadge status={project.verificationStatus} />
        </div>
        <p className={styles.path}>{project.repositoryUrl}</p>
        <p className={shared.secondary}>
          {project.description ||
            'A description has not been confirmed for this repository yet. Open it on GitHub to see its contents.'}
        </p>
        {project.technologies.length > 0 && <p>Technologies: {project.technologies.join(', ')}</p>}
      </div>
      {project.imageUrl && (
        <img className={styles.preview} src={project.imageUrl} alt={project.imageAlt ?? ''} />
      )}
      <div className={shared.actions}>
        <ExternalLink href={project.repositoryUrl} variant="primary">
          Open on GitHub
        </ExternalLink>
        <LinkButton to={`/inspect/${project.id}`}>
          <ScanSearch size={16} aria-hidden="true" />
          Inspect record
        </LinkButton>
      </div>
    </div>
  )
}

export function ProjectsApp() {
  const { projectId, project, projects } = useWindowProject('projects')
  const loading = useAppSelector((state) => state.projects.loading)
  const error = useAppSelector((state) => state.projects.error)
  const [query, setQuery] = useState('')

  if (loading) {
    return (
      <div className={shared.app}>
        <Loading label="Loading repositories" />
      </div>
    )
  }
  if (error) {
    return (
      <div role="alert">
        <EmptyState icon={CircleX} title="Repositories could not be loaded" description={error} />
      </div>
    )
  }
  if (project) return <ProjectDetails project={project} />
  if (projectId !== undefined) {
    return (
      <EmptyState
        icon={FolderGit2}
        title={`Project not found: ${projectId}`}
        description="No repository in the confirmed inventory has this ID."
        action={<LinkButton to="/projects">Back to projects</LinkButton>}
      />
    )
  }
  if (projects.length === 0) {
    return <EmptyState icon={FolderGit2} title="No repositories in the inventory" />
  }
  return <Inventory projects={projects} query={query} onQueryChange={setQuery} />
}
