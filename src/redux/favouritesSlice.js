import { createSlice } from '@reduxjs/toolkit'

// Lo slice dei preferiti: contiene la lista dei lavori salvati
const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: { list: [] },
  reducers: {
    // payload: l'intero oggetto job
    addToFavourites: (state, action) => {
      const giaPresente = state.list.some((job) => job._id === action.payload._id)
      if (!giaPresente) {
        state.list.push(action.payload) // grazie a Immer non mutiamo davvero lo stato
      }
    },
    // payload: l'_id del job da rimuovere
    removeFromFavourites: (state, action) => {
      state.list = state.list.filter((job) => job._id !== action.payload)
    },
  },
})

export const { addToFavourites, removeFromFavourites } = favouritesSlice.actions
export default favouritesSlice.reducer
