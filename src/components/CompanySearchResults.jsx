import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap'
import Job from './Job'

const BASE_URL = 'https://strive-benchmark.herokuapp.com/api/jobs?company='

const CompanySearchResults = () => {
  const { company } = useParams()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const getJobs = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(BASE_URL + encodeURIComponent(company))
        if (!response.ok) throw new Error('Errore nel recupero dei lavori')
        const { data } = await response.json()
        setJobs(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    getJobs()
  }, [company])

  return (
    <Container>
      <Row>
        <Col xs={10} className="mx-auto">
          <h1 className="display-6 mb-4">Lavori di {company}</h1>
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

export default CompanySearchResults
