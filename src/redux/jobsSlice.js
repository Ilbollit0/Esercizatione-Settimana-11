import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { JOBS_URL } from '../api'

// Action creator asincrono: createAsyncThunk genera e dispatcha da solo
// le tre azioni jobs/fetch/pending, jobs/fetch/fulfilled e jobs/fetch/rejected.
// signal serve per annullare la fetch se parte una nuova ricerca.
export const fetchJobs = createAsyncThunk('jobs/fetch', async (query, { signal }) => {
  const params = new URLSearchParams({ search: query, limit: 20 })
  const response = await fetch(`${JOBS_URL}?${params}`, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const { data } = await response.json()
  return data
})

// Secondo reducer: memorizza i risultati della ricerca (state.jobs)
const jobsSlice = createSlice({
  name: 'jobs',
  initialState: { query: '', results: [], isLoading: false, fetchError: null },
  reducers: {},
  // extraReducers rispondono alle azioni generate dal thunk: i tre stati della fetch
  extraReducers: (builder) =>
    builder
      .addCase(fetchJobs.pending, (state, action) => {
        state.query = action.meta.arg // la stringa passata a fetchJobs(query)
        state.isLoading = true
        state.fetchError = null
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.isLoading = false
        state.results = action.payload
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        // una ricerca annullata non e' un errore: ne e' gia' partita un'altra
        if (action.meta.aborted) return
        state.isLoading = false
        state.fetchError = action.error.message
      }),
})

export default jobsSlice.reducer
