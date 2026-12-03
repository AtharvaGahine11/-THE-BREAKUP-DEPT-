import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const loading = useAuthStore((s) => s.loading);
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const validateForm = () => {
    const next = {};
    const trimmedName = displayName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 30) {
      next.name = 'Display name must be 2 to 30 characters';
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      next.email = 'Enter a valid email address';
    }
    if (
      password.length < 8 ||
      password.length > 72 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      next.password =
        'Password must be 8 to 72 characters with at least one letter and one number';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const fieldErrors = validateForm();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    try {
      await register({
        displayName: displayName.trim(),
        email: email.trim(),
        password,
      });
      showToast('Employee dossier created.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiErr = err?.response?.data?.error;
      if (apiErr?.code === 'EMAIL_TAKEN') {
        setErrors({ email: apiErr.message || 'This email is already registered' });
      } else if (apiErr?.code === 'VALIDATION_ERROR' && Array.isArray(apiErr.details)) {
        const mapped = {};
        apiErr.details.forEach((d) => {
          if (d.path === 'displayName') mapped.name = d.message;
          if (d.path === 'email') mapped.email = d.message;
          if (d.path === 'password') mapped.password = d.message;
        });
        setErrors(mapped);
      } else {
        setServerError(apiErr?.message || 'Unable to complete registration.');
      }
    }
  };

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container">
          <div className="auth-card">
            <p className="type-label chapter-eyebrow">HR Onboarding</p>
            <h1 className="type-h2" style={{ marginBottom: '8px' }}>
              Create Employee File
            </h1>
            <p style={{ marginTop: 0, marginBottom: '24px', color: 'var(--ink-muted)' }}>
              Register to save exit reports, manage privacy, and vote in the Hall of Fame.
            </p>

            {serverError ? (
              <div className="alert-banner" role="alert" style={{ marginBottom: '20px' }}>
                {serverError}
              </div>
            ) : null}

            <form className="form-stack" noValidate onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="register-name">
                  Display Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  data-testid="register-name"
                  autoComplete="name"
                  placeholder="Alex Mercer"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                {errors.name ? (
                  <p className="form-error" data-testid="register-error-name" role="alert">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="register-email">
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  className="form-input"
                  data-testid="register-email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email ? (
                  <p className="form-error" data-testid="register-error-email" role="alert">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="register-password">
                  Password
                </label>
                <div className="form-input-wrap">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input form-input--with-toggle"
                    data-testid="register-password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters with 1 number"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="form-error" data-testid="register-error-password" role="alert">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                data-testid="register-submit"
                style={{ width: '100%' }}
              >
                {loading ? 'Creating File...' : 'Register'}
              </Button>
            </form>

            <p style={{ marginTop: '20px', marginBottom: 0, fontSize: '14px', color: 'var(--ink-muted)' }}>
              Already have a personnel file?{' '}
              <Link to="/login" style={{ color: 'var(--rose-pink)', fontWeight: 600 }}>
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default Register;
