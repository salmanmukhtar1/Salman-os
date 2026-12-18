import { Link, useParams } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export function DesktopPage() {
  return (
    <main>
      <h1>SALMAN.OS</h1>
      <p>Desktop placeholder (route: /).</p>
      <nav>
        <Link to="/projects">Projects</Link> | <Link to="/registration">Registration</Link> |{' '}
        <Link to="/terminal">Terminal</Link>
      </nav>
    </main>
  )
}

export function ProjectsPage() {
  const projects = useAppSelector((state) => state.projects.projects)
  return (
    <main>
      <h1>PROJECTS.EXE</h1>
      <p>Repository inventory placeholder (route: /projects).</p>
      <p>Repositories loaded: {projects.length}</p>
      <Link to="/">Back to desktop</Link>
    </main>
  )
}

function useProjectById() {
  const { projectId } = useParams<{ projectId: string }>()
  const project = useAppSelector((state) =>
    state.projects.projects.find((p) => p.id === projectId),
  )
  return { projectId, project }
}

export function ProjectDetailPage() {
  const { projectId, project } = useProjectById()
  return (
    <main>
      <h1>Project details</h1>
      {project ? (
        <p>{project.name}</p>
      ) : (
        <p>Project not found: {projectId}</p>
      )}
      <Link to="/projects">Back to projects</Link>
    </main>
  )
}

export function InspectPage() {
  const { projectId, project } = useProjectById()
  return (
    <main>
      <h1>INSPECT.EXE</h1>
      {project ? (
        <p>Inspecting: {project.name}</p>
      ) : (
        <p>Project not found: {projectId}</p>
      )}
      <Link to="/projects">Back to projects</Link>
    </main>
  )
}

export function RegistrationPage() {
  return (
    <main>
      <h1>REGISTRATION.EXE</h1>
      <p>Registration placeholder (route: /registration).</p>
      <Link to="/">Back to desktop</Link>
    </main>
  )
}

export function TerminalPage() {
  return (
    <main>
      <h1>TERMINAL.EXE</h1>
      <p>Terminal placeholder (route: /terminal).</p>
      <Link to="/">Back to desktop</Link>
    </main>
  )
}

export function NotFoundPage() {
  return (
    <main>
      <h1>404</h1>
      <p>Page not found.</p>
      <Link to="/">Back to desktop</Link>
    </main>
  )
}