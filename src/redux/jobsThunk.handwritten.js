// PASSO 1 · Il thunk scritto a mano (NON collegato allo store, serve per confronto).
// L'action creator ritorna una funzione invece di un oggetto: redux-thunk le passa
// dispatch e getState, e lei invia tre azioni: caricamento, dati, errore.
// createAsyncThunk in jobsSlice.js fa la stessa cosa e genera da solo i tre action type.
import { JOBS_URL } from '../api'

export const fetchJobsByHand = (query) => async (dispatch) => {
  dispatch({ type: 'jobs/loading', payload: query })
  try {
    const params = new URLSearchParams({ search: query, limit: 20 })
    const response = await fetch(`${JOBS_URL}?${params}`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const { data } = await response.json()
    dispatch({ type: 'jobs/loaded', payload: data })
  } catch (err) {
    dispatch({ type: 'jobs/error', payload: err.message })
  }
}

// Il reducer corrispondente: copie immutabili scritte a mano con lo spread
const initialState = { query: '', results: [], isLoading: false, fetchError: null }

export const jobsReducerByHand = (state = initialState, action) => {
  switch (action.type) {
    case 'jobs/loading':
      return { ...state, query: action.payload, isLoading: true, fetchError: null }
    case 'jobs/loaded':
      return { ...state, isLoading: false, results: action.payload }
    case 'jobs/error':
      return { ...state, isLoading: false, fetchError: action.payload }
    default:
      return state
  }
}
