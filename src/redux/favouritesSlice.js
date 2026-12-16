import { createSlice } from '@reduxjs/toolkit'

// Slice dei preferiti: si occupa SOLO della sua fetta di stato (state.favourites)
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: { list: [] },
  reducers: {
    // payload: l'intero oggetto job
    addToFavourites: (state, action) => {
      state.list.push(action.payload) // Immer: sembra una mutazione, ma produce un nuovo stato
    },
    // payload: l'_id del job da rimuovere (per id, non per indice)
    removeFromFavourites: (state, action) => {
      state.list = state.list.filter((job) => job._id !== action.payload)
    },
  },
})

export const { addToFavourites, removeFromFavourites } = favouritesSlice.actions
export default favouritesSlice.reducer

// Selettore: dice se un job e' gia' tra i preferiti
export const selectIsFavourite = (id) => (state) =>
  state.favourites.list.some((job) => job._id === id)

// Action creator con thunk: ritorna una funzione invece di un oggetto.
// Con getState leggiamo lo store e decidiamo QUALE azione fare,
// cosi' il reducer resta una funzione pura e semplice.
export const toggleFavourite = (job) => (dispatch, getState) => {
  const giaPresente = selectIsFavourite(job._id)(getState())
  if (giaPresente) {
    dispatch(removeFromFavourites(job._id))
  } else {
    dispatch(addToFavourites(job))
  }
}
