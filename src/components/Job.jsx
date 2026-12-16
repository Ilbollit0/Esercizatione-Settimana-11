import { Row, Col, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { selectIsFavourite, toggleFavourite } from '../redux/favouritesSlice'

const Job = ({ data }) => {
  const dispatch = useDispatch()
  const isFavourite = useSelector(selectIsFavourite(data._id))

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
        <Button
          variant={isFavourite ? 'danger' : 'outline-warning'}
          size="sm"
          onClick={() => dispatch(toggleFavourite(data))}
        >
          {isFavourite ? 'Rimuovi' : '★ Salva'}
        </Button>
      </Col>
    </Row>
  )
}

export default Job
