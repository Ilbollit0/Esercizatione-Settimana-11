import { configureStore } from '@reduxjs/toolkit'
import favouritesReducer from './favouritesSlice'
import jobsReducer from './jobsSlice'

// Reducers multipli: ogni chiave e' una "fetta" dello store
export const store = configureStore({
  reducer: {
    favourites: favouritesReducer, // lavori salvati
    jobs: jobsReducer, // risultati della ricerca
  },
})
