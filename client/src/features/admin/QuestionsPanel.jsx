import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Search, Trash2, XCircle } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Skeleton from '../../components/ui/Skeleton';
import { useToast } from '../../app/providers/ToastProvider';

const DEPARTMENTS = ['communication', 'loyalty', 'effort', 'drama', 'commitment'];
const TYPES = [
  { value: 'multiple_choice', label: 'Multiple Choice' },
  { value: 'scenario', label: 'Scenario' },
  { value: 'this_or_that', label: 'This or That' },
  { value: 'hypothetical', label: 'Hypothetical' },
  { value: 'personality', label: 'Personality' },
];

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

function createDefaultOption(key) {
  return {
    key,
    label: '',
    weights: {
      communication: 0,
      loyalty: 0,
      effort: 0,
      drama: 0,
      commitment: 0,
    },
  };
}

function makeEmptyDraft() {
  return {
    code: '',
    department: 'communication',
    type: 'scenario',
    prompt: '',
    skippable: true,
    order: 100,
    inQuick: false,
    inFull: false,
    options: [createDefaultOption('A'), createDefaultOption('B')],
  };
}

export function QuestionsPanel() {
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [draft, setDraft] = useState(makeEmptyDraft);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/questions', {
        params: { search, department, page, limit: 15 },
      });
      setItems(res.data.data.items || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to load questions.');
    } finally {
      setLoading(false);
    }
  }, [department, page, search, showToast]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const openCreateModal = () => {
    setEditingQuestion(null);
    setDraft(makeEmptyDraft());
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    setDraft({
      code: q.code,
      department: q.department,
      type: q.type,
      prompt: q.prompt,
      skippable: Boolean(q.skippable),
      order: q.order,
      inQuick: Boolean(q.inQuick),
      inFull: Boolean(q.inFull),
      options: (q.options || []).map((opt) => ({
        key: opt.key,
        label: opt.label,
        weights: {
          communication: opt.weights?.communication ?? 0,
          loyalty: opt.weights?.loyalty ?? 0,
          effort: opt.weights?.effort ?? 0,
          drama: opt.weights?.drama ?? 0,
          commitment: opt.weights?.commitment ?? 0,
        },
      })),
    });
    setFormError('');
    setModalOpen(true);
  };

  const updateOptionField = (idx, field, value) => {
    setDraft((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => (i === idx ? { ...opt, [field]: value } : opt)),
    }));
  };

  const updateOptionWeight = (idx, dept, value) => {
    const parsed = Math.max(-3, Math.min(3, Number.parseInt(value || '0', 10) || 0));
    setDraft((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) =>
        i === idx
          ? {
              ...opt,
              weights: {
                ...opt.weights,
                [dept]: parsed,
              },
            }
          : opt
      ),
    }));
  };

  const handleAddOption = () => {
    if (draft.options.length >= 4) return;
    const nextKey = OPTION_KEYS[draft.options.length];
    setDraft((prev) => ({
      ...prev,
      options: [...prev.options, createDefaultOption(nextKey)],
    }));
  };

  const handleRemoveOption = (idx) => {
    if (draft.options.length <= 2) return;
    const remaining = draft.options
      .filter((_, i) => i !== idx)
      .map((opt, i) => ({ ...opt, key: OPTION_KEYS[i] }));
    setDraft((prev) => ({ ...prev, options: remaining }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (editingQuestion) {
        const res = await api.patch(`/admin/questions/${editingQuestion.id}`, {
          department: draft.department,
          type: draft.type,
          prompt: draft.prompt,
          options: draft.options,
          skippable: draft.skippable,
          order: Number(draft.order),
          inQuick: draft.inQuick,
          inFull: draft.inFull,
        });
        const updated = res.data.data.question;
        setItems((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
        showToast(`Saved ${updated.code} (v${updated.version}).`);
      } else {
        const res = await api.post('/admin/questions', {
          ...draft,
          code: draft.code.trim().toUpperCase(),
          order: Number(draft.order),
        });
        const created = res.data.data.question;
        showToast(`Created ${created.code} as inactive (v1).`);
        await loadQuestions();
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err?.response?.data?.error?.message || 'Please check all question fields and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (q) => {
    setBusyId(q.id);
    try {
      const res = await api.patch(`/admin/questions/${q.id}/active`, { active: !q.active });
      const updated = res.data.data.question;
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast(`${updated.code} is now ${updated.active ? 'active' : 'inactive'}.`);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to update question state.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSoftDelete = async (q) => {
    setBusyId(q.id);
    try {
      const res = await api.delete(`/admin/questions/${q.id}`);
      const updated = res.data.data.question;
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast(`${updated.code} deactivated (soft deleted).`);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to deactivate question.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-panel" data-testid="admin-questions-panel">
      <div className="admin-panel__header">
        <div>
          <span className="eyebrow">Interview Curriculum</span>
          <h2 className="h2" style={{ marginTop: '4px' }}>
            Question Bank Editor
          </h2>
        </div>
        <Button type="button" onClick={openCreateModal} data-testid="admin-new-question-btn">
          <Plus size={16} aria-hidden="true" /> New Question
        </Button>
      </div>

      <form
        className="admin-toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}
      >
        <div className="admin-search-box">
          <Search size={16} aria-hidden="true" className="muted" />
          <input
            type="search"
            className="input"
            placeholder="Search by code (e.g. COM-001) or prompt..."
            aria-label="Search questions"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select
          className="input"
          aria-label="Filter by department"
          style={{ width: 'auto', minWidth: '170px' }}
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept.charAt(0).toUpperCase() + dept.slice(1)}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Skeleton height="84px" />
          <Skeleton height="84px" />
          <Skeleton height="84px" />
        </div>
      ) : items.length === 0 ? (
        <div className="admin-card">
          <p className="muted">No questions matched the active filter.</p>
        </div>
      ) : (
        <div className="admin-list">
          {items.map((q) => {
            const isBusy = busyId === q.id;
            return (
              <div key={q.id} className="admin-question-card" data-testid={`question-row-${q.code}`}>
                <div className="admin-question-card__top">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    <strong style={{ fontFamily: 'monospace', fontSize: '15px' }}>{q.code}</strong>
                    <span className="pill">v{q.version || 1}</span>
                    <span className="pill">{q.department}</span>
                    <span className="pill">{q.type}</span>
                    <span className={`pill ${q.active ? 'pill--ok' : 'pill--danger'}`}>
                      {q.active ? 'Active' : 'Inactive'}
                    </span>
                    {q.inQuick ? <span className="pill">Quick</span> : null}
                    {q.inFull ? <span className="pill">Full</span> : null}
                  </div>
                  <div className="admin-row-actions">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => openEditModal(q)}
                      data-testid={`edit-question-${q.code}`}
                    >
                      <Edit3 size={14} aria-hidden="true" /> Edit
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(q)}
                      data-testid={`toggle-question-active-${q.code}`}
                    >
                      {q.active ? (
                        <>
                          <XCircle size={14} aria-hidden="true" /> Deactivate
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={14} aria-hidden="true" /> Activate
                        </>
                      )}
                    </Button>
                    {q.active ? (
                      <Button
                        type="button"
                        variant="danger"
                        disabled={isBusy}
                        onClick={() => handleSoftDelete(q)}
                        data-testid={`delete-question-${q.code}`}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Soft Delete
                      </Button>
                    ) : null}
                  </div>
                </div>
                <p style={{ marginTop: '10px', lineHeight: 1.5 }}>{q.prompt}</p>
                <div className="admin-options-summary">
                  {(q.options || []).map((opt) => (
                    <span key={opt.key} className="muted" style={{ fontSize: '12px' }}>
                      <strong>{opt.key}:</strong> {opt.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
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
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingQuestion ? `Edit Question ${editingQuestion.code}` : 'Create New Question'}
      >
        <form onSubmit={handleSave} className="admin-modal-form">
          {formError ? (
            <div className="admin-alert" role="alert">
              {formError}
            </div>
          ) : null}

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Code (XXX-000)</span>
              <input
                type="text"
                className="input"
                required
                disabled={Boolean(editingQuestion)}
                placeholder="COM-099"
                value={draft.code}
                onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                data-testid="question-code-input"
              />
            </label>

            <label className="admin-field">
              <span>Department</span>
              <select
                className="input"
                value={draft.department}
                onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Style Type</span>
              <select
                className="input"
                value={draft.type}
                onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Display Order</span>
              <input
                type="number"
                className="input"
                min={1}
                max={999}
                required
                value={draft.order}
                onChange={(e) => setDraft((p) => ({ ...p, order: e.target.value }))}
              />
            </label>
          </div>

          <label className="admin-field">
            <span>Interview Prompt (10–300 chars)</span>
            <textarea
              className="input"
              rows={3}
              required
              minLength={10}
              maxLength={300}
              value={draft.prompt}
              onChange={(e) => setDraft((p) => ({ ...p, prompt: e.target.value }))}
              data-testid="question-prompt-input"
            />
          </label>

          <div className="admin-checkbox-row">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={draft.skippable}
                onChange={(e) => setDraft((p) => ({ ...p, skippable: e.target.checked }))}
              />
              <span>Skippable</span>
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={draft.inQuick}
                onChange={(e) => setDraft((p) => ({ ...p, inQuick: e.target.checked }))}
              />
              <span>Include in Quick (15)</span>
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={draft.inFull}
                onChange={(e) => setDraft((p) => ({ ...p, inFull: e.target.checked }))}
              />
              <span>Include in Full (30)</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '14px' }}>Options &amp; Server Scoring Weights (-3 to +3)</strong>
            {draft.options.length < 4 ? (
              <Button type="button" variant="secondary" onClick={handleAddOption}>
                <Plus size={14} aria-hidden="true" /> Add Option
              </Button>
            ) : null}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {draft.options.map((opt, idx) => (
              <div key={opt.key} className="admin-option-editor">
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="pill">{opt.key}</span>
                  <input
                    type="text"
                    className="input"
                    required
                    placeholder={`Option ${opt.key} response label`}
                    value={opt.label}
                    onChange={(e) => updateOptionField(idx, 'label', e.target.value)}
                    data-testid={`question-option-${opt.key}-label`}
                  />
                  {draft.options.length > 2 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Remove option ${opt.key}`}
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
                <div className="admin-weights-grid">
                  {DEPARTMENTS.map((dept) => (
                    <label key={dept} className="admin-weight-cell">
                      <span>{dept.slice(0, 4).toUpperCase()}</span>
                      <input
                        type="number"
                        className="input"
                        min={-3}
                        max={3}
                        value={opt.weights[dept]}
                        onChange={(e) => updateOptionWeight(idx, dept, e.target.value)}
                        data-testid={`question-option-${opt.key}-weight-${dept}`}
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {editingQuestion ? (
            <p className="muted" style={{ fontSize: '12px' }}>
              Note: Modifying option weights automatically increments the question version (currently v
              {editingQuestion.version || 1}).
            </p>
          ) : (
            <p className="muted" style={{ fontSize: '12px' }}>
              New questions are saved inactive (v1) so you can inspect them before activating.
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} data-testid="question-save-btn">
              {saving ? 'Saving...' : editingQuestion ? 'Save Changes' : 'Create Question'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default QuestionsPanel;
