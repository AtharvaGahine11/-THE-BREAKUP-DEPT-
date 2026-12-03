import { useCallback, useEffect, useState } from 'react';
import { Search, Shield, UserCheck, UserX } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../auth/authStore';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { useToast } from '../../app/providers/ToastProvider';

export function UsersPanel() {
  const currentUser = useAuthStore((s) => s.user);
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: { search, page, limit: 15 },
      });
      setItems(res.data.data.items || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleRoleToggle = async (target) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    setBusyId(target.id);
    try {
      const res = await api.patch(`/admin/users/${target.id}/role`, { role: nextRole });
      const updated = res.data.data.user;
      setItems((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(`Updated ${updated.displayName} role to ${updated.role}.`);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to update role.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSuspendToggle = async (target) => {
    const nextSuspended = !target.suspended;
    setBusyId(target.id);
    try {
      const res = await api.patch(`/admin/users/${target.id}/suspend`, { suspended: nextSuspended });
      const updated = res.data.data.user;
      setItems((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast(
        updated.suspended
          ? `${updated.displayName} has been suspended.`
          : `${updated.displayName} has been reactivated.`
      );
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to update suspension status.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-panel" data-testid="admin-users-panel">
      <div className="admin-panel__header">
        <div>
          <span className="eyebrow">Personnel Directory</span>
          <h2 className="h2" style={{ marginTop: '4px' }}>
            User Accounts &amp; Roles
          </h2>
        </div>
        <span className="pill">{pagination.total} users</span>
      </div>

      <form className="admin-toolbar" onSubmit={handleSearchSubmit}>
        <div className="admin-search-box">
          <Search size={16} aria-hidden="true" className="muted" />
          <input
            type="search"
            className="input"
            placeholder="Search by display name or email..."
            aria-label="Search users"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            data-testid="admin-users-search"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {search ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        ) : null}
      </form>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Skeleton height="56px" />
          <Skeleton height="56px" />
          <Skeleton height="56px" />
        </div>
      ) : items.length === 0 ? (
        <div className="admin-card">
          <p className="muted">No matching user accounts were found.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => {
                const isSelf = currentUser && u.id === currentUser.id;
                const isBusy = busyId === u.id;
                return (
                  <tr key={u.id} data-testid={`admin-user-row-${u.email}`}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {u.displayName}{' '}
                        {isSelf ? (
                          <span className="pill" style={{ fontSize: '11px', padding: '2px 8px' }}>
                            You
                          </span>
                        ) : null}
                      </div>
                      <div className="muted" style={{ fontSize: '13px' }}>
                        {u.email}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`pill ${u.role === 'admin' ? 'pill--accent' : ''}`}
                        data-testid={`user-role-${u.email}`}
                      >
                        <Shield size={12} aria-hidden="true" /> {u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`pill ${u.suspended ? 'pill--danger' : 'pill--ok'}`}
                        data-testid={`user-status-${u.email}`}
                      >
                        {u.suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isSelf || isBusy}
                          title={isSelf ? 'Cannot change your own role' : undefined}
                          onClick={() => handleRoleToggle(u)}
                          data-testid={`toggle-role-${u.email}`}
                        >
                          {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                        </Button>
                        <Button
                          type="button"
                          variant={u.suspended ? 'primary' : 'danger'}
                          disabled={isSelf || isBusy}
                          title={isSelf ? 'Cannot suspend your own account' : undefined}
                          onClick={() => handleSuspendToggle(u)}
                          data-testid={`toggle-suspend-${u.email}`}
                        >
                          {u.suspended ? (
                            <>
                              <UserCheck size={14} aria-hidden="true" /> Reactivate
                            </>
                          ) : (
                            <>
                              <UserX size={14} aria-hidden="true" /> Suspend
                            </>
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 ? (
        <div className="pagination">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="muted" style={{ fontSize: '14px' }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default UsersPanel;
