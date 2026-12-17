import { useRef, useState } from 'react'
import { Container, Row, Col, Form } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchJobs } from '../redux/jobsSlice'
import FetchSpinner from './common/FetchSpinner'
import FetchError from './common/FetchError'
import Job from './Job'

const MainSearch = () => {
  const dispatch = useDispatch()
  // i risultati stanno nello store: restano anche se si cambia pagina e si torna qui
  const { query: lastQuery, results, isLoading, fetchError } = useSelector((state) => state.jobs)
  const [query, setQuery] = useState(lastQuery)
  const lastRequest = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const testo = query.trim()
    if (!testo) return
    lastRequest.current?.abort() // annulla la ricerca precedente se e' ancora in corso
    lastRequest.current = dispatch(fetchJobs(testo))
  }

  return (
    <Container>
      <Row>
        <Col xs={10} className="mx-auto">
          <h1 className="display-5 mb-4">Remote Jobs Search</h1>
          <Form onSubmit={handleSubmit}>
            <Form.Control
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca un lavoro e premi Invio (es. developer)"
            />
          </Form>
        </Col>
        <Col xs={10} className="mx-auto mt-4 mb-5">
          {isLoading && <FetchSpinner />}
          {fetchError && <FetchError error={fetchError} />}
          {!isLoading &&
            !fetchError &&
            results.map((job) => <Job key={job._id} data={job} />)}
        </Col>
      </Row>
    </Container>
  )
}

export default MainSearch
