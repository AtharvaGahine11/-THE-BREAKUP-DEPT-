import { Link } from 'react-router-dom';
import SoundToggle from '../ui/SoundToggle';
import MotionToggle from '../ui/MotionToggle';
import useAuthStore from '../../features/auth/authStore';

export function Footer() {
  const user = useAuthStore((s) => s.user);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
              THE BREAKUP DEPARTMENT™
            </p>
            <p style={{ marginTop: '12px', color: 'var(--ink-muted)', maxWidth: '360px' }}>
              Love is complicated. HR makes it official. Fictional exit interviews for
              modern relationship performance reviews.
            </p>
          </div>

          <nav className="footer__links" aria-label="Footer navigation">
            <span className="type-label" style={{ color: 'var(--cream)', marginBottom: '4px' }}>
              Directory
            </span>
            <Link to="/" className="footer__link">
              Home
            </Link>
            <Link to="/department" className="footer__link">
              Department Explorer
            </Link>
            <Link to="/quotes" className="footer__link">
              HR Quote Archive
            </Link>
            <Link to="/hall-of-fame" className="footer__link">
              Hall of Fame
            </Link>
            <Link to="/leaderboard" className="footer__link">
              Leaderboard
            </Link>
            <Link to="/interview/start" className="footer__link">
              Start Exit Interview
            </Link>
            {user ? (
              <Link to="/dashboard" className="footer__link">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="footer__link">
                  Log in
                </Link>
                <Link to="/register" className="footer__link">
                  Register
                </Link>
              </>
            )}
          </nav>

          <div>
            <span className="type-label" style={{ color: 'var(--cream)', display: 'block', marginBottom: '12px' }}>
              Experience Controls
            </span>
            <div className="footer__controls">
              <SoundToggle />
              <MotionToggle />
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p style={{ margin: 0 }} data-testid="footer-disclaimer">
            The Breakup Department is an entertainment experience. It is not a psychological
            assessment, diagnosis, or relationship advice.
          </p>
          <p style={{ margin: 0 }}>© {new Date().getFullYear()} THE BREAKUP DEPARTMENT™</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
