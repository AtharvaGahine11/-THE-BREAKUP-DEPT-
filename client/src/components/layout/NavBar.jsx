import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Award, ChevronDown, History, LayoutDashboard, LogOut, Menu, Settings, Shield, User, X } from 'lucide-react';
import useAuthStore from '../../features/auth/authStore';
import { useToast } from '../../app/providers/ToastProvider';

const PUBLIC_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/department', label: 'Department' },
  { to: '/quotes', label: 'Quotes' },
  { to: '/hall-of-fame', label: 'Hall of Fame' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/interview/start', label: 'Exit Interview' },
];

export function NavBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { showToast } = useToast();

  const isHeroRoute = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        setMenuOpen(false);
      }
    };
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setDrawerOpen(false);
    showToast('Signed out.');
    navigate('/', { replace: true });
  };

  const solidNav = !isHeroRoute || scrolled || drawerOpen;

  return (
    <header className={`navbar ${solidNav ? 'navbar--solid' : 'navbar--transparent'}`}>
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <img src="/favicon.svg" alt="" width="28" height="28" aria-hidden="true" />
          <span>THE BREAKUP DEPT™</span>
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
              }
            >
              {item.label}
            </NavLink>
          ))}

          {!user ? (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
                }
              >
                Log in
              </NavLink>
              <NavLink
                to="/register"
                className="btn btn--primary"
                style={{ padding: '10px 18px', marginLeft: '4px' }}
              >
                Register
              </NavLink>
            </>
          ) : (
            <div className="nav-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="nav-user-trigger"
                data-testid="nav-user-menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <User size={16} aria-hidden="true" />
                <span>{user.displayName}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>

              {menuOpen ? (
                <div className="nav-dropdown" role="menu">
                  <Link to="/dashboard" className="nav-dropdown__item" role="menuitem">
                    <LayoutDashboard size={16} aria-hidden="true" />
                    <span>Dashboard</span>
                  </Link>
                  <Link to="/history" className="nav-dropdown__item" role="menuitem" data-testid="nav-history-link">
                    <History size={16} aria-hidden="true" />
                    <span>History</span>
                  </Link>
                  <Link to="/achievements" className="nav-dropdown__item" role="menuitem" data-testid="nav-achievements-link">
                    <Award size={16} aria-hidden="true" />
                    <span>Achievements</span>
                  </Link>
                  <Link to="/settings" className="nav-dropdown__item" role="menuitem" data-testid="nav-settings-link">
                    <Settings size={16} aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                  {user.role === 'admin' ? (
                    <Link
                      to="/admin"
                      className="nav-dropdown__item"
                      role="menuitem"
                      data-testid="nav-admin-link"
                    >
                      <Shield size={16} aria-hidden="true" />
                      <span>Admin Console</span>
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    className="nav-dropdown__item"
                    role="menuitem"
                    data-testid="nav-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </nav>

        <button
          type="button"
          className="navbar__burger"
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          {drawerOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {drawerOpen ? (
        <nav id="mobile-nav-drawer" className="navbar__drawer" aria-label="Mobile navigation">
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
              }
            >
              {item.label}
            </NavLink>
          ))}
          {!user ? (
            <>
              <NavLink to="/login" className="navbar__link">
                Log in
              </NavLink>
              <NavLink to="/register" className="navbar__link">
                Register
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className="navbar__link">
                Dashboard ({user.displayName})
              </NavLink>
              <NavLink to="/history" className="navbar__link">
                History
              </NavLink>
              <NavLink to="/achievements" className="navbar__link">
                Achievements
              </NavLink>
              <NavLink to="/settings" className="navbar__link">
                Settings
              </NavLink>
              {user.role === 'admin' ? (
                <NavLink to="/admin" className="navbar__link" data-testid="nav-admin-mobile-link">
                  Admin Console
                </NavLink>
              ) : null}
              <button
                type="button"
                className="navbar__link"
                style={{ background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          )}
        </nav>
      ) : null}
    </header>
  );
}

export default NavBar;
