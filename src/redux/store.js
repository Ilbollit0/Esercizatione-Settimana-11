import { configureStore } from '@reduxjs/toolkit'
import favouritesReducer from './favouritesSlice'
import jobsReducer from './jobsSlice'
import { jobsApi } from './jobsApi'

// Reducers multipli: ogni chiave e' una "fetta" dello store
export const store = configureStore({
  reducer: {
    favourites: favouritesReducer, // lavori salvati
    jobs: jobsReducer, // risultati della ricerca
    [jobsApi.reducerPath]: jobsApi.reducer, // cache di RTK Query (lavori per azienda)
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(jobsApi.middleware), // serve a RTK Query
})
