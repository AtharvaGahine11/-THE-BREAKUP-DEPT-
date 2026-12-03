import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const destination = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoginError('');

    if (!EMAIL_REGEX.test(email.trim()) || !password) {
      setLoginError('Enter a valid email address and password');
      return;
    }

    try {
      await login({ email: email.trim(), password });
      showToast('Signed in to The Breakup Department.');
      navigate(destination, { replace: true });
    } catch (err) {
      const apiErr = err?.response?.data?.error;
      setLoginError(apiErr?.message || 'Incorrect email or password');
    }
  };

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container">
          <div className="auth-card">
            <p className="type-label chapter-eyebrow">Employee Sign-In</p>
            <h1 className="type-h2" style={{ marginBottom: '8px' }}>
              Attend Your Session
            </h1>
            <p style={{ marginTop: 0, marginBottom: '24px', color: 'var(--ink-muted)' }}>
              Sign in to review saved exit reports and personnel preferences.
            </p>

            {loginError ? (
              <div
                className="alert-banner"
                role="alert"
                data-testid="login-error"
                style={{ marginBottom: '20px' }}
              >
                {loginError}
              </div>
            ) : null}

            <form className="form-stack" noValidate onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  data-testid="login-email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <div className="form-input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input form-input--with-toggle"
                    data-testid="login-password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    data-testid="login-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                data-testid="login-submit"
                style={{ width: '100%' }}
              >
                {loading ? 'Verifying Credentials...' : 'Log in'}
              </Button>
            </form>

            <p style={{ marginTop: '20px', marginBottom: 0, fontSize: '14px', color: 'var(--ink-muted)' }}>
              New to the department?{' '}
              <Link to="/register" style={{ color: 'var(--rose-pink)', fontWeight: 600 }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default Login;
