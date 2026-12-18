import { createBrowserRouter } from 'react-router-dom'
import {
  DesktopPage,
  ProjectsPage,
  ProjectDetailPage,
  InspectPage,
  RegistrationPage,
  TerminalPage,
  NotFoundPage,
} from './pages'

export const router = createBrowserRouter([
  { path: '/', element: <DesktopPage /> },
  { path: '/projects', element: <ProjectsPage /> },
  { path: '/projects/:projectId', element: <ProjectDetailPage /> },
  { path: '/inspect/:projectId', element: <InspectPage /> },
  { path: '/registration', element: <RegistrationPage /> },
  { path: '/terminal', element: <TerminalPage /> },
  { path: '*', element: <NotFoundPage /> },
])