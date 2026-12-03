import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../app/providers/ToastProvider';
import { QUOTE_CATEGORIES, QUOTES } from '../data/quotes';

export function Quotes() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { showToast } = useToast();

  const filteredQuotes = useMemo(() => {
    if (selectedCategory === 'All') return QUOTES;
    return QUOTES.filter((q) => q.category === selectedCategory);
  }, [selectedCategory]);

  const handleCopy = async (quote) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(`"${quote.text}" — The Breakup Department™`);
      }
      showToast(`Copied ${quote.memoCode} to clipboard.`);
    } catch {
      showToast(`Selected ${quote.memoCode}.`);
    }
  };

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Official HR Memo Archive</p>
            <h1 className="type-h1">Quotes from the Exit Desk.</h1>
            <p style={{ marginTop: '20px', color: 'var(--ink-muted)' }}>
              {QUOTES.length} original observations from our fictional Human Resources team.
              Filter by division or copy any memo for personal reference.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--charcoal">
        <div className="container">
          <div className="filter-row" role="group" aria-label="Filter quotes by department">
            {QUOTE_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`chip ${selectedCategory === category ? 'chip--active' : ''}`}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredQuotes.length === 0 ? (
            <EmptyState
              title="No memos filed under this filter"
              description="Try selecting All to view every archived quote."
              action={
                <Button variant="primary" onClick={() => setSelectedCategory('All')}>
                  Reset Filter
                </Button>
              }
            />
          ) : (
            <div className="quotes-grid">
              {filteredQuotes.map((quote) => (
                <article key={quote.id} className="quote-card">
                  <div>
                    <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                      {quote.memoCode} · {quote.category}
                    </p>
                    <blockquote className="type-quote" style={{ marginTop: '14px' }}>
                      &ldquo;{quote.text}&rdquo;
                    </blockquote>
                  </div>

                  <div>
                    <Button variant="ghost" onClick={() => handleCopy(quote)}>
                      <Copy size={16} aria-hidden="true" />
                      Copy Memo
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

export default Quotes;
