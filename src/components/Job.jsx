import { Row, Col, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { addToFavourites, removeFromFavourites } from '../redux/favouritesSlice'

const Job = ({ data }) => {
  const dispatch = useDispatch()

  // controlliamo nello store se questo lavoro e' gia' tra i preferiti
  const isFavourite = useSelector((state) =>
    state.favourites.list.some((job) => job._id === data._id),
  )

  return (
    <Row className="job-row align-items-center">
      <Col xs={3}>
        <Link to={`/company/${data.company_name}`}>{data.company_name}</Link>
      </Col>
      <Col xs={7}>
        <a href={data.url} target="_blank" rel="noreferrer">
          {data.title}
        </a>
      </Col>
      <Col xs={2} className="text-end">
        {isFavourite ? (
          <Button variant="danger" size="sm" onClick={() => dispatch(removeFromFavourites(data._id))}>
            Rimuovi
          </Button>
        ) : (
          <Button variant="outline-warning" size="sm" onClick={() => dispatch(addToFavourites(data))}>
            ★ Salva
          </Button>
        )}
      </Col>
    </Row>
  )
}

export default Job
