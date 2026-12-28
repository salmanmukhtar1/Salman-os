import type { ReactNode } from 'react'
import { Fragment } from 'react'
import { ScanSearch } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import {
  Badge,
  CopyButton,
  Divider,
  EmptyState,
  ExternalLink,
  LinkButton,
} from '../../components/ui'
import { useAppSelector } from '../../store/hooks'
import type { GitHubProject } from '../../store/slices/projectsSlice'
import shared from '../app.module.css'
import { ProjectBadge } from '../projects/ProjectBadge'
import { useWindowProject } from '../projects/useWindowProject'
import styles from './InspectApp.module.css'

/** Lets a long URL wrap after its slashes instead of in the middle of a name. */
function Url({ children }: { children: string }) {
  return children.split('/').map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ))
}

function FieldRow({ name, value, confirmed }: { name: string; value: ReactNode; confirmed: boolean }) {
  return (
    <tr>
      <th scope="row">{name}</th>
      <td>{confirmed ? value : <span className={shared.secondary}>No confirmed value</span>}</td>
      <td>
        {confirmed ? <Badge status="success">Confirmed</Badge> : <Badge>Not confirmed</Badge>}
      </td>
    </tr>
  )
}

function Inspection({ project }: { project: GitHubProject }) {
  const confirmed = project.verificationStatus === 'confirmed'
  const cloneCommand = `git clone ${project.repositoryUrl}.git`

  return (
    <>
      <div className={styles.header}>
        <h3>{project.name}</h3>
        <ProjectBadge status={project.verificationStatus} />
      </div>
      <div className={shared.actions}>
        <ExternalLink href={project.repositoryUrl} variant="primary">
          Open on GitHub
        </ExternalLink>
        <LinkButton to="/projects">Back to projects</LinkButton>
      </div>

      <section className={shared.stack} aria-labelledby="inspect-fields">
        <h4 id="inspect-fields">Fields</h4>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Field</th>
              <th scope="col">Value</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <FieldRow name="name" value={project.name} confirmed={confirmed} />
            <FieldRow name="repositoryUrl" value={<Url>{project.repositoryUrl}</Url>} confirmed={confirmed} />
            <FieldRow
              name="description"
              value={project.description}
              confirmed={project.description !== ''}
            />
            <FieldRow
              name="technologies"
              value={project.technologies.join(', ')}
              confirmed={project.technologies.length > 0}
            />
          </tbody>
        </table>
      </section>

      <section className={shared.stack} aria-labelledby="inspect-clone">
        <h4 id="inspect-clone">Clone over HTTPS</h4>
        <div className={styles.command}>
          <code>{cloneCommand}</code>
          <CopyButton text={cloneCommand} label="clone command" />
        </div>
      </section>

      <section className={shared.stack} aria-labelledby="inspect-record">
        <h4 id="inspect-record">Inventory record</h4>
        <p className={shared.secondary}>
          The exact data SALMAN.OS holds. Repository contents are not read or summarised here.
        </p>
        <pre className={styles.record}>{JSON.stringify(project, null, 2)}</pre>
      </section>
    </>
  )
}

export function InspectApp() {
  const selectedId = useAppSelector((state) => state.projects.selectedProjectId)
  const { projectId, project, projects } = useWindowProject('inspect', selectedId)

  return (
    <div className={styles.layout}>
      <nav className={styles.sidebar} aria-label="Projects to inspect">
        <ul>
          {projects.map(({ id, name }) => (
            <li key={id}>
              <NavLink
                to={`/inspect/${id}`}
                className={styles.item}
                aria-current={id === project?.id ? 'page' : undefined}
              >
                {name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.separator}>
        <Divider />
      </div>
      <div className={shared.app}>
        {project ? (
          <Inspection project={project} />
        ) : (
          <EmptyState
            icon={ScanSearch}
            title={projectId === undefined ? 'No project selected' : `Project not found: ${projectId}`}
            description="Choose a project from the list to inspect its record."
            action={<LinkButton to="/projects">Back to projects</LinkButton>}
          />
        )}
      </div>
    </div>
  )
}
