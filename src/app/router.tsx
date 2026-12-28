import { createBrowserRouter } from 'react-router-dom'
import { OperatingEnvironment } from '../components/desktop/OperatingEnvironment'
import { FailurePage, NotFoundPage } from './pages'

// The desktop stays mounted across its routes and opens the matching window
// itself (see useRouteWindows), so these routes render nothing of their own.
export const router = createBrowserRouter([
  {
    element: <OperatingEnvironment />,
    errorElement: <FailurePage />,
    children: [
      { path: '/', element: null },
      { path: '/projects', element: null },
      { path: '/projects/:projectId', element: null },
      { path: '/inspect/:projectId', element: null },
      { path: '/registration', element: null },
      { path: '/terminal', element: null },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
