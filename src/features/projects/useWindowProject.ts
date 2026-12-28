import { useEffect, useState } from 'react'
import { useLocation, useMatch, useNavigationType } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { selectProject } from '../../store/slices/projectsSlice'

/**
 * The project a window is showing. The window follows its own route and keeps
 * its project while the address bar belongs to another application. Going back
 * to the desktop undoes the choice.
 */
export function useWindowProject(
  app: 'projects' | 'inspect',
  initialId?: string | null,
) {
  const dispatch = useAppDispatch()
  const projects = useAppSelector((state) => state.projects.projects)
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const match = useMatch(`/${app}/:projectId?`)
  const [projectId, setProjectId] = useState(match ? match.params.projectId : (initialId ?? undefined))

  // Adjusting state while rendering avoids showing the previous project first.
  const [seenPath, setSeenPath] = useState(pathname)
  if (pathname !== seenPath) {
    setSeenPath(pathname)
    if (match) setProjectId(match.params.projectId)
    else if (pathname === '/' && navigationType === 'POP') setProjectId(undefined)
  }

  const project = projects.find((candidate) => candidate.id === projectId?.toLowerCase())
  const routedId = match?.params.projectId !== undefined ? project?.id : undefined

  useEffect(() => {
    if (routedId) dispatch(selectProject(routedId))
  }, [routedId, dispatch])

  return { projectId, project, projects }
}
