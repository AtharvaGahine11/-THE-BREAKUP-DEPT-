import { useNavigate, useParams } from 'react-router-dom';
import { BarChart3, Flag, HelpCircle, Layers, Shield, Users } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import StatsPanel from '../features/admin/StatsPanel';
import UsersPanel from '../features/admin/UsersPanel';
import QuestionsPanel from '../features/admin/QuestionsPanel';
import ClassificationsPanel from '../features/admin/ClassificationsPanel';
import ModerationPanel from '../features/admin/ModerationPanel';

const ADMIN_SECTIONS = [
  { key: 'stats', label: 'Aggregate Stats', icon: BarChart3 },
  { key: 'users', label: 'Users & Roles', icon: Users },
  { key: 'questions', label: 'Question Bank', icon: HelpCircle },
  { key: 'classifications', label: 'Classifications', icon: Layers },
  { key: 'moderation', label: 'Moderation Queue', icon: Flag },
];

export function Admin() {
  const { section } = useParams();
  const navigate = useNavigate();

  const activeSection = ADMIN_SECTIONS.some((s) => s.key === section) ? section : 'stats';

  const handleSelectSection = (key) => {
    navigate(key === 'stats' ? '/admin' : `/admin/${key}`);
  };

  return (
    <PageShell>
      <section className="section section--dark" style={{ paddingTop: '112px' }}>
        <div className="container">
          <div className="admin-page-head">
            <div>
              <span className="eyebrow">Administration</span>
              <h1 className="h2" style={{ marginTop: '6px' }}>
                HR Executive Console
              </h1>
            </div>
            <span className="pill pill--accent">
              <Shield size={14} aria-hidden="true" /> Admin Access Verified
            </span>
          </div>

          <div className="admin-layout">
            <aside className="admin-sidebar" aria-label="Admin sections">
              {ADMIN_SECTIONS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`admin-nav-btn ${active ? 'admin-nav-btn--active' : ''}`}
                    onClick={() => handleSelectSection(item.key)}
                    data-testid={`admin-tab-${item.key}`}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </aside>

            <div className="admin-main">
              {activeSection === 'stats' ? <StatsPanel /> : null}
              {activeSection === 'users' ? <UsersPanel /> : null}
              {activeSection === 'questions' ? <QuestionsPanel /> : null}
              {activeSection === 'classifications' ? <ClassificationsPanel /> : null}
              {activeSection === 'moderation' ? <ModerationPanel /> : null}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default Admin;
