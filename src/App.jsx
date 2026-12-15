import { Routes, Route } from 'react-router-dom'
import MyNavbar from './components/MyNavbar'
import MainSearch from './components/MainSearch'
import CompanySearchResults from './components/CompanySearchResults'
import Favourites from './components/Favourites'

function App() {
  return (
    <>
      <MyNavbar />
      <Routes>
        <Route path="/" element={<MainSearch />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="/company/:company" element={<CompanySearchResults />} />
      </Routes>
    </>
  )
}

export default App
