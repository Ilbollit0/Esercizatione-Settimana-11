import { Navbar, Nav, Container, Badge } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

const MyNavbar = () => {
  // leggiamo dallo store quanti preferiti ci sono
  const numeroPreferiti = useSelector((state) => state.favourites.list.length)

  return (
    <Navbar bg="dark" data-bs-theme="dark" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/">
          Remote Jobs
        </Navbar.Brand>
        <Nav>
          <Nav.Link as={Link} to="/">
            Cerca
          </Nav.Link>
          <Nav.Link as={Link} to="/favourites">
            Preferiti <Badge bg="warning" text="dark">{numeroPreferiti}</Badge>
          </Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  )
}

export default MyNavbar
