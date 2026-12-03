import { ArrowLeft } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';

export function NotFound() {
  return (
    <PageShell>
      <section className="section section--dark" data-testid="not-found-page">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Error 404 · File Missing</p>
            <h1 className="type-h1">This personnel file does not exist.</h1>
            <p style={{ marginTop: '20px', color: 'var(--ink-muted)' }}>
              Either the record was shredded, marked confidential, or never filed with the
              Breakup Department in the first place.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '32px' }}>
              <Button to="/" variant="primary">
                <ArrowLeft size={16} aria-hidden="true" />
                Return to Lobby
              </Button>
              <Button to="/department" variant="ghost">
                Explore the Department
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default NotFound;
