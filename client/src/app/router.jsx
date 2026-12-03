import { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Landing from '../pages/Landing';
import PageShell from '../components/layout/PageShell';
import Skeleton from '../components/ui/Skeleton';
import { PublicOnly, RequireAuth, RequireRole } from '../features/auth/Guards';

const Department = lazy(() => import('../pages/Department'));
const Quotes = lazy(() => import('../pages/Quotes'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const InterviewStart = lazy(() => import('../pages/InterviewStart'));
const InterviewRoom = lazy(() => import('../pages/InterviewRoom'));
const Evaluating = lazy(() => import('../pages/Evaluating'));
const Report = lazy(() => import('../pages/Report'));
const HallOfFame = lazy(() => import('../pages/HallOfFame'));
const Leaderboard = lazy(() => import('../pages/Leaderboard'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const History = lazy(() => import('../pages/History'));
const Achievements = lazy(() => import('../pages/Achievements'));
const Settings = lazy(() => import('../pages/Settings'));
const Admin = lazy(() => import('../pages/Admin'));
const NotFound = lazy(() => import('../pages/NotFound'));

function withSuspense(node) {
  return (
    <Suspense
      fallback={
        <PageShell>
          <section className="section section--compact section--dark">
            <div className="container reading-block" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Skeleton height="36px" width="55%" />
              <Skeleton height="160px" />
            </div>
          </section>
        </PageShell>
      }
    >
      {node}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Landing />,
  },
  {
    path: '/department',
    element: withSuspense(<Department />),
  },
  {
    path: '/quotes',
    element: withSuspense(<Quotes />),
  },
  {
    path: '/hall-of-fame',
    element: withSuspense(<HallOfFame />),
  },
  {
    path: '/leaderboard',
    element: withSuspense(<Leaderboard />),
  },
  {
    path: '/login',
    element: withSuspense(
      <PublicOnly>
        <Login />
      </PublicOnly>
    ),
  },
  {
    path: '/register',
    element: withSuspense(
      <PublicOnly>
        <Register />
      </PublicOnly>
    ),
  },
  {
    path: '/interview/start',
    element: withSuspense(<InterviewStart />),
  },
  {
    path: '/interview/:interviewId',
    element: withSuspense(<InterviewRoom />),
  },
  {
    path: '/interview/:interviewId/evaluating',
    element: withSuspense(<Evaluating />),
  },
  {
    path: '/reports/:reportCode',
    element: withSuspense(<Report />),
  },
  {
    path: '/dashboard',
    element: withSuspense(
      <RequireAuth>
        <Dashboard />
      </RequireAuth>
    ),
  },
  {
    path: '/history',
    element: withSuspense(
      <RequireAuth>
        <History />
      </RequireAuth>
    ),
  },
  {
    path: '/achievements',
    element: withSuspense(
      <RequireAuth>
        <Achievements />
      </RequireAuth>
    ),
  },
  {
    path: '/settings',
    element: withSuspense(
      <RequireAuth>
        <Settings />
      </RequireAuth>
    ),
  },
  {
    path: '/admin',
    element: withSuspense(
      <RequireRole role="admin">
        <Admin />
      </RequireRole>
    ),
  },
  {
    path: '/admin/:section',
    element: withSuspense(
      <RequireRole role="admin">
        <Admin />
      </RequireRole>
    ),
  },
  {
    path: '*',
    element: withSuspense(<NotFound />),
  },
]);

export default router;
