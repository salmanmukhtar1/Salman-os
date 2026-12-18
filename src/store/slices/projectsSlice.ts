import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface GitHubProject {
  id: string
  name: string
  description: string
  repositoryUrl: string
  technologies: string[]
  verificationStatus: 'confirmed' | 'unidentified'
}

export interface ProjectsState {
  projects: GitHubProject[]
  selectedProjectId: string | null
  loading: boolean
  error: string | null
}

// Intentionally empty: verified repository data is added in Phase 7.
const initialState: ProjectsState = {
  projects: [],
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
