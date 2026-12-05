import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
export default function ProtectedRoute() {
  const { user, loading } = useAuth(); const loc = useLocation()
  if (loading) return <div className="page-stub" role="status">Loading…</div>
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: loc.pathname }} />
}
