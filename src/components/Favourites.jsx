import { Container, Row, Col, Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Job from './Job'

const Favourites = () => {
  // leggiamo la lista dei preferiti dallo store Redux
  const favourites = useSelector((state) => state.favourites.list)

  return (
    <Container>
      <Row>
        <Col xs={10} className="mx-auto">
          <h1 className="display-6 mb-4">I tuoi preferiti</h1>
          {favourites.length === 0 ? (
            <Alert variant="info">
              Non hai ancora salvato nessun lavoro. <Link to="/">Vai alla ricerca</Link>
            </Alert>
          ) : (
            favourites.map((job) => <Job key={job._id} data={job} />)
          )}
        </Col>
      </Row>
    </Container>
  )
}

export default Favourites
