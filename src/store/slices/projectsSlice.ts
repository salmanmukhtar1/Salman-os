import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { repositories } from '../../features/projects/repositories'

export interface GitHubProject {
  id: string
  name: string
  description: string
  repositoryUrl: string
  technologies: string[]
  imageUrl?: string
  imageAlt?: string
  verificationStatus: 'confirmed' | 'unidentified'
}

export interface ProjectsState {
  projects: GitHubProject[]
  selectedProjectId: string | null
  loading: boolean
  error: string | null
}

const initialState: ProjectsState = {
  projects: repositories,
  selectedProjectId: null,
  loading: false,
  error: null,
}

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    selectProject(state, action: PayloadAction<string | null>) {
      state.selectedProjectId = action.payload
    },
  },
})

export const { selectProject } = projectsSlice.actions
export default projectsSlice.reducer
