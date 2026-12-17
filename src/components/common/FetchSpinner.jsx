import { Spinner } from 'react-bootstrap'

const FetchSpinner = () => (
  <Spinner animation="border" variant="primary" role="status">
    <span className="visually-hidden">Caricamento...</span>
  </Spinner>
)

export default FetchSpinner
