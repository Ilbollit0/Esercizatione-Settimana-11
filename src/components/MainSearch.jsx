import { useState } from 'react'
import { Container, Row, Col, Form, Spinner, Alert } from 'react-bootstrap'
import Job from './Job'

const BASE_URL = 'https://strive-benchmark.herokuapp.com/api/jobs?search='

const MainSearch = () => {
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(BASE_URL + query + '&limit=20')
      if (!response.ok) throw new Error('Errore nel recupero dei lavori')
      const { data } = await response.json()
      setJobs(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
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
          {loading && <Spinner animation="border" variant="primary" />}
          {error && <Alert variant="danger">{error}</Alert>}
          {jobs.map((job) => (
            <Job key={job._id} data={job} />
          ))}
        </Col>
      </Row>
    </Container>
  )
}

export default MainSearch
