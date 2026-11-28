import { Navigate } from 'react-router-dom';

export default function Welcome() {
  return <Navigate to="/login" replace />;
}
