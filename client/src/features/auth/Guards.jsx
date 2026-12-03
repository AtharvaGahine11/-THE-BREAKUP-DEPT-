import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from './authStore';
import PageShell from '../../components/layout/PageShell';
import Skeleton from '../../components/ui/Skeleton';

function GuardLoadingShell() {
  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container reading-block" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Skeleton height="36px" width="60%" />
          <Skeleton height="20px" width="90%" />
          <Skeleton height="120px" />
        </div>
      </section>
    </PageShell>
  );
}

export function PublicOnly({ children }) {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <GuardLoadingShell />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export function RequireAuth({ children }) {
  const { user, initialized } = useAuthStore();
  const location = useLocation();
  if (!initialized) return <GuardLoadingShell />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export function RequireRole({ role, children }) {
  const { user, initialized } = useAuthStore();
  const location = useLocation();
  if (!initialized) return <GuardLoadingShell />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (user.role !== role) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
