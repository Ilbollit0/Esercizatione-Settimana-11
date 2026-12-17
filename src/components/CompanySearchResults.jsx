import { useParams } from 'react-router-dom'
import { Container, Row, Col, Alert } from 'react-bootstrap'
import { useGetCompanyJobsQuery } from '../redux/jobsApi'
import FetchSpinner from './common/FetchSpinner'
import FetchError from './common/FetchError'
import Job from './Job'

const CompanySearchResults = () => {
  const { company } = useParams()
  // RTK Query: fetch, loading, errore e cache in una riga
  const { data: jobs = [], isLoading, error } = useGetCompanyJobsQuery(company)

  return (
    <Container>
      <Row>
        <Col xs={10} className="mx-auto">
          <h1 className="display-6 mb-4">Lavori di {company}</h1>
          {isLoading && <FetchSpinner />}
          {error && <FetchError error={error.error ?? `HTTP ${error.status}`} />}
          {!isLoading && !error && jobs.length === 0 && (
            <Alert variant="info">Nessun lavoro trovato per questa azienda</Alert>
          )}
          {jobs.map((job) => (
            <Job key={job._id} data={job} />
          ))}
        </Col>
      </Row>
    </Container>
  )
}

export default CompanySearchResults
