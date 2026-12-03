import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Layers, Plus, Save, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { useToast } from '../../app/providers/ToastProvider';

const FIELDS = ['overall', 'communication', 'loyalty', 'effort', 'drama', 'commitment'];
const OPS = [
  { value: 'gte', label: '>=' },
  { value: 'lte', label: '<=' },
  { value: 'gt', label: '>' },
  { value: 'lt', label: '<' },
  { value: 'eq', label: '=' },
];

const DEPT_WEIGHTS = {
  communication: 0.25,
  loyalty: 0.2,
  effort: 0.2,
  drama: 0.15,
  commitment: 0.2,
};

function matchesCondition(scores, condition) {
  const value = Number(scores[condition.field] ?? 0);
  const target = Number(condition.value ?? 0);
  switch (condition.op) {
    case 'gte':
      return value >= target;
    case 'lte':
      return value <= target;
    case 'gt':
      return value > target;
    case 'lt':
      return value < target;
    case 'eq':
      return value === target;
    default:
      return false;
  }
}

function previewClassify(scores, rules) {
  for (const rule of rules || []) {
    const conditions = rule.conditions || [];
    if (conditions.length === 0 || conditions.every((c) => matchesCondition(scores, c))) {
      return rule;
    }
  }
  return { code: 'CONFUSED_EMPLOYEE', label: 'Confused Employee' };
}

export function ClassificationsPanel() {
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeDoc, setActiveDoc] = useState(null);
  const [versions, setVersions] = useState([]);
  const [label, setLabel] = useState('Official HR Classification Matrix');
  const [rules, setRules] = useState([]);

  const [previewScores, setPreviewScores] = useState({
    communication: 55,
    loyalty: 88,
    effort: 71,
    drama: 44,
    commitment: 67,
  });

  const computedPreview = useMemo(() => {
    const overall = Math.round(
      previewScores.communication * DEPT_WEIGHTS.communication +
        previewScores.loyalty * DEPT_WEIGHTS.loyalty +
        previewScores.effort * DEPT_WEIGHTS.effort +
        previewScores.drama * DEPT_WEIGHTS.drama +
        previewScores.commitment * DEPT_WEIGHTS.commitment
    );
    const fullScores = { ...previewScores, overall };
    return {
      scores: fullScores,
      match: previewClassify(fullScores, rules),
    };
  }, [previewScores, rules]);

  const loadMatrices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/classifications');
      const { active, versions: allVersions } = res.data.data;
      setActiveDoc(active || null);
      setVersions(allVersions || []);
      if (active) {
        setLabel(active.label || 'Official HR Classification Matrix');
        setRules(
          (active.rules || []).map((r) => ({
            code: r.code,
            label: r.label,
            conditions: (r.conditions || []).map((c) => ({ ...c })),
          }))
        );
      }
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to load classification rules.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMatrices();
  }, [loadMatrices]);

  const updateRule = (idx, field, value) => {
    setRules((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const addRuleBeforeCatchAll = () => {
    const insertIndex = Math.max(0, rules.length - 1);
    const newRule = {
      code: `CUSTOM_TIER_${rules.length + 1}`,
      label: 'Custom HR Classification',
      conditions: [{ field: 'overall', op: 'gte', value: 70 }],
    };
    setRules((prev) => [...prev.slice(0, insertIndex), newRule, ...prev.slice(insertIndex)]);
  };

  const removeRule = (idx) => {
    if (rules.length <= 1 || idx === rules.length - 1) return;
    setRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const addCondition = (ruleIdx) => {
    if (ruleIdx === rules.length - 1) return;
    setRules((prev) =>
      prev.map((r, i) =>
        i === ruleIdx
          ? {
              ...r,
              conditions: [...r.conditions, { field: 'communication', op: 'lte', value: 50 }],
            }
          : r
      )
    );
  };

  const updateCondition = (ruleIdx, condIdx, field, value) => {
    setRules((prev) =>
      prev.map((r, i) =>
        i === ruleIdx
          ? {
              ...r,
              conditions: r.conditions.map((c, j) =>
                j === condIdx
                  ? { ...c, [field]: field === 'value' ? Number(value) : value }
                  : c
              ),
            }
          : r
      )
    );
  };

  const removeCondition = (ruleIdx, condIdx) => {
    setRules((prev) =>
      prev.map((r, i) =>
        i === ruleIdx
          ? { ...r, conditions: r.conditions.filter((_, j) => j !== condIdx) }
          : r
      )
    );
  };

  const handleSaveNewVersion = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const sanitizedRules = rules.map((r, idx) => ({
        code: r.code.trim().toUpperCase(),
        label: r.label.trim(),
        conditions: idx === rules.length - 1 ? [] : r.conditions,
      }));
      const res = await api.post('/admin/classifications', {
        label: label.trim(),
        rules: sanitizedRules,
      });
      const created = res.data.data.classification;
      showToast(`Published classification matrix v${created.rulesVersion}.`);
      await loadMatrices();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to save classification matrix.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !activeDoc) {
    return (
      <div className="admin-panel" data-testid="admin-classifications-panel">
        <Skeleton height="120px" />
        <Skeleton height="240px" />
      </div>
    );
  }

  return (
    <div className="admin-panel" data-testid="admin-classifications-panel">
      <div className="admin-panel__header">
        <div>
          <span className="eyebrow">Classification Engine</span>
          <h2 className="h2" style={{ marginTop: '4px' }}>
            Classification Matrix &amp; Versioning
          </h2>
          <p className="muted" style={{ fontSize: '14px', marginTop: '4px' }}>
            Saving creates a new active matrix version. Earlier reports keep their historical{' '}
            <code>rangeVersion</code> snapshot.
          </p>
        </div>
        {activeDoc ? (
          <span className="pill pill--accent" data-testid="active-rules-version">
            Active: v{activeDoc.rulesVersion}
          </span>
        ) : null}
      </div>

      <div className="admin-split-grid">
        <form onSubmit={handleSaveNewVersion} className="admin-card" style={{ gap: '14px' }}>
          <div className="admin-card__head">
            <h3 className="h3" style={{ fontSize: '20px' }}>
              Rule Matrix Draft
            </h3>
            <Button type="button" variant="secondary" onClick={addRuleBeforeCatchAll}>
              <Plus size={14} aria-hidden="true" /> Add Rule
            </Button>
          </div>

          <label className="admin-field">
            <span>Matrix Label</span>
            <input
              type="text"
              className="input"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              data-testid="classification-label-input"
            />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {rules.map((rule, idx) => {
              const isCatchAll = idx === rules.length - 1;
              return (
                <div key={`${rule.code}-${idx}`} className="admin-rule-card">
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="pill">{isCatchAll ? 'Catch-All' : `#${idx + 1}`}</span>
                    <input
                      type="text"
                      className="input"
                      style={{ flex: '1 1 150px', fontFamily: 'monospace' }}
                      value={rule.code}
                      onChange={(e) => updateRule(idx, 'code', e.target.value.toUpperCase())}
                      aria-label={`Rule ${idx + 1} code`}
                    />
                    <input
                      type="text"
                      className="input"
                      style={{ flex: '2 1 180px' }}
                      value={rule.label}
                      onChange={(e) => updateRule(idx, 'label', e.target.value)}
                      aria-label={`Rule ${idx + 1} label`}
                    />
                    {!isCatchAll ? (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => removeRule(idx)}
                        aria-label={`Delete rule ${rule.label}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>

                  {isCatchAll ? (
                    <p className="muted" style={{ fontSize: '12px', marginTop: '8px' }}>
                      Final catch-all rule runs with zero conditions if no prior rule matches.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                      {rule.conditions.map((cond, condIdx) => (
                        <div key={condIdx} className="admin-cond-row">
                          <select
                            className="input"
                            value={cond.field}
                            onChange={(e) => updateCondition(idx, condIdx, 'field', e.target.value)}
                          >
                            {FIELDS.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                          <select
                            className="input"
                            value={cond.op}
                            onChange={(e) => updateCondition(idx, condIdx, 'op', e.target.value)}
                          >
                            {OPS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            className="input"
                            min={0}
                            max={100}
                            value={cond.value}
                            onChange={(e) => updateCondition(idx, condIdx, 'value', e.target.value)}
                          />
                          {rule.conditions.length > 1 ? (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => removeCondition(idx, condIdx)}
                            >
                              Remove
                            </Button>
                          ) : null}
                        </div>
                      ))}
                      <div>
                        <Button type="button" variant="secondary" onClick={() => addCondition(idx)}>
                          <Plus size={13} aria-hidden="true" /> Add Condition
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
            <Button type="submit" disabled={saving} data-testid="save-classification-version-btn">
              <Save size={15} aria-hidden="true" /> {saving ? 'Saving...' : 'Save as New Version'}
            </Button>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="admin-card" data-testid="classification-live-preview">
            <div className="admin-card__head">
              <h3 className="h3" style={{ fontSize: '20px' }}>
                <Eye size={18} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                Live Threshold Preview
              </h3>
              <span className="pill pill--accent" data-testid="preview-overall-score">
                Overall: {computedPreview.scores.overall}
              </span>
            </div>

            <div className="admin-preview-result">
              <span className="eyebrow">Predicted Classification</span>
              <strong style={{ fontSize: '20px', display: 'block', marginTop: '4px' }} data-testid="preview-classification-label">
                {computedPreview.match.label}
              </strong>
              <span className="muted" style={{ fontSize: '12px', fontFamily: 'monospace' }}>
                {computedPreview.match.code}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
              {Object.keys(DEPT_WEIGHTS).map((dept) => (
                <label key={dept} className="admin-slider-row">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ textTransform: 'capitalize' }}>{dept}</span>
                    <strong>{previewScores[dept]}</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={previewScores[dept]}
                    onChange={(e) =>
                      setPreviewScores((prev) => ({
                        ...prev,
                        [dept]: Number(e.target.value),
                      }))
                    }
                    data-testid={`preview-slider-${dept}`}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card__head">
              <h3 className="h3" style={{ fontSize: '20px' }}>
                <Layers size={18} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                Version History
              </h3>
              <span className="pill">{versions.length} versions</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
              {versions.map((v) => (
                <div key={v._id || v.rulesVersion} className="admin-version-row">
                  <div>
                    <strong>v{v.rulesVersion}</strong> · {v.label}
                    <div className="muted" style={{ fontSize: '12px' }}>
                      {(v.rules || []).length} rules
                    </div>
                  </div>
                  <span className={`pill ${v.active ? 'pill--ok' : ''}`}>
                    {v.active ? 'Active' : 'Archived'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClassificationsPanel;
