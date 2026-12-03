import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Save, Trash2 } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';
import { useSoundContext } from '../app/providers/SoundProvider';
import { useMotionContext } from '../app/providers/MotionProvider';
import api from '../services/api';

export function Settings() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { soundEnabled, setSoundEnabled } = useSoundContext();
  const { userReducedMotion, isTestMode, setReducedMotion } = useMotionContext();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [visibilityDefault, setVisibilityDefault] = useState(user?.visibilityDefault || 'private');
  const [prefSound, setPrefSound] = useState(
    Boolean(user?.prefs?.soundEnabled ?? soundEnabled)
  );
  const [prefMotion, setPrefMotion] = useState(
    Boolean(user?.prefs?.reducedMotion ?? userReducedMotion)
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await api.patch('/users/me', {
        displayName: displayName.trim(),
        visibilityDefault,
        prefs: {
          soundEnabled: prefSound,
          reducedMotion: prefMotion,
        },
      });
      const updated = res.data.data.user;
      updateUser(updated);
      setSoundEnabled(prefSound);
      setReducedMotion(prefMotion);
      showToast('Account settings saved.');
    } catch (err) {
      setFormError(err?.response?.data?.error?.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError('');
    setDeleting(true);
    try {
      await api.delete('/users/me', {
        data: {
          password: deletePassword,
          confirmation: deleteConfirmText.trim().toUpperCase(),
        },
      });
      setDeleteModalOpen(false);
      showToast('Your account and associated exit records have been deleted.');
      navigate('/', { replace: true });
      setTimeout(() => clearAuth(), 0);
    } catch (err) {
      setDeleteError(
        err?.response?.data?.error?.message || 'Please check your password and type DELETE.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Account Controls</p>
            <h1 className="type-h1">Settings</h1>
            <p style={{ marginTop: '12px', color: 'var(--ink-muted)' }}>
              Update your personnel display name, audio and motion preferences, and default exit
              report privacy.
            </p>
          </div>

          <div className="settings-grid" style={{ marginTop: '32px' }}>
            <form className="stat-card form-stack" onSubmit={handleSaveProfile} data-testid="settings-form">
              <h2 className="type-h3" style={{ fontSize: '22px' }}>
                Profile &amp; Experience Preferences
              </h2>

              {formError ? (
                <div className="alert-banner" role="alert">
                  {formError}
                </div>
              ) : null}

              <div className="form-field">
                <label className="form-label" htmlFor="settings-display-name">
                  Display Name (2–30 characters)
                </label>
                <input
                  id="settings-display-name"
                  type="text"
                  className="form-input"
                  required
                  minLength={2}
                  maxLength={30}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  data-testid="settings-display-name"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="settings-visibility">
                  Default New Report Visibility
                </label>
                <select
                  id="settings-visibility"
                  className="form-input"
                  value={visibilityDefault}
                  onChange={(e) => setVisibilityDefault(e.target.value)}
                  data-testid="settings-visibility"
                >
                  <option value="private">Private (only visible to you)</option>
                  <option value="public_anonymous">
                    Public Anonymous (shared on Hall of Fame without email)
                  </option>
                </select>
              </div>

              <label className="settings-toggle-row">
                <input
                  type="checkbox"
                  checked={prefSound}
                  onChange={(e) => setPrefSound(e.target.checked)}
                  data-testid="settings-sound-toggle"
                />
                <span>
                  <strong>Enable optional Web Audio UI effects</strong>
                  <small style={{ display: 'block', color: 'var(--ink-muted)' }}>
                    Muted by default; subtle chimes for stamps, reveals, and actions.
                  </small>
                </span>
              </label>

              <label className="settings-toggle-row">
                <input
                  type="checkbox"
                  checked={prefMotion}
                  onChange={(e) => setPrefMotion(e.target.checked)}
                  data-testid="settings-motion-toggle"
                />
                <span>
                  <strong>Prefer reduced motion</strong>
                  <small style={{ display: 'block', color: 'var(--ink-muted)' }}>
                    Disables scroll scrub animations and minimizes UI transitions
                    {isTestMode ? ' (always active in test mode).' : '.'}
                  </small>
                </span>
              </label>

              <div>
                <Button type="submit" disabled={saving} data-testid="settings-save-btn">
                  <Save size={16} aria-hidden="true" /> {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </div>
            </form>

            <aside className="danger-zone" data-testid="settings-danger-zone">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffc2cd' }}>
                <AlertTriangle size={20} aria-hidden="true" />
                <h2 className="type-h3" style={{ fontSize: '20px', color: '#ffd5dc' }}>
                  Danger Zone
                </h2>
              </div>
              <p style={{ margin: '12px 0 18px', color: 'var(--ink-muted)', fontSize: '14px' }}>
                Deleting your account permanently removes your profile, interview history, filed
                reports, votes, flags, and earned commendations. This cannot be undone.
              </p>
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  setDeletePassword('');
                  setDeleteConfirmText('');
                  setDeleteError('');
                  setDeleteModalOpen(true);
                }}
                data-testid="open-delete-account-btn"
              >
                <Trash2 size={16} aria-hidden="true" /> Delete Account
              </Button>
            </aside>
          </div>
        </div>
      </section>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Account Deletion"
      >
        <form className="form-stack" onSubmit={handleDeleteAccount}>
          {deleteError ? (
            <div className="alert-banner" role="alert">
              {deleteError}
            </div>
          ) : null}

          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '14px' }}>
            Enter your current password and type <strong>DELETE</strong> to permanently erase your
            account.
          </p>

          <div className="form-field">
            <label className="form-label" htmlFor="delete-password">
              Current Password
            </label>
            <input
              id="delete-password"
              type="password"
              className="form-input"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              data-testid="delete-account-password"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="delete-confirm-word">
              Confirmation (type DELETE)
            </label>
            <input
              id="delete-confirm-word"
              type="text"
              className="form-input"
              required
              placeholder="DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              data-testid="delete-account-confirm"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button type="button" variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={deleting}
              data-testid="confirm-delete-account-btn"
            >
              {deleting ? 'Deleting...' : 'Permanently Delete'}
            </Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}

export default Settings;
