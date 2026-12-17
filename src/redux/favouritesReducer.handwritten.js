// PASSO 1 · Il reducer dei preferiti scritto a mano (NON usato dallo store, serve per confronto).
// E' quello che createSlice genera per noi in favouritesSlice.js:
// stesse azioni e stesso stato, ma action type, action creator e copie immutabili scritti a mano.

export const ADD_TO_FAVOURITES = 'favourites/addToFavourites'
export const REMOVE_FROM_FAVOURITES = 'favourites/removeFromFavourites'

// Action creator sincroni: ritornano un oggetto (un'azione Redux)
export const addToFavourites = (job) => ({ type: ADD_TO_FAVOURITES, payload: job })
export const removeFromFavourites = (id) => ({ type: REMOVE_FROM_FAVOURITES, payload: id })

const initialState = { list: [] }

const favouritesReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TO_FAVOURITES:
      return { ...state, list: [...state.list, action.payload] }
    case REMOVE_FROM_FAVOURITES:
      // per id, non per indice
      return { ...state, list: state.list.filter((job) => job._id !== action.payload) }
    default:
      return state
  }
}

export default favouritesReducer
