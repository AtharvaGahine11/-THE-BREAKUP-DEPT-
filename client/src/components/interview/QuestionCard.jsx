import AnswerOption from './AnswerOption';

const DEPARTMENT_DISPLAY = {
  communication: 'Communication Division',
  loyalty: 'Trust & Loyalty Division',
  effort: 'Effort Accounting',
  drama: 'Drama Control',
  commitment: 'Commitment Board',
};

const STYLE_DISPLAY = {
  scenario: 'Scenario',
  multiple_choice: 'Multiple Choice',
  this_or_that: 'This or That',
  hypothetical: 'Hypothetical',
  personality: 'Self-Profile',
};

export function QuestionCard({ question, selectedKey, onSelect }) {
  return (
    <article className="question-card">
      <div className="question-card__meta">
        <span className="type-label" style={{ color: 'var(--rose-pink)' }}>
          {DEPARTMENT_DISPLAY[question.department] || question.department}
        </span>
        <span className="type-label" style={{ color: 'var(--ink-muted)' }}>
          {question.code} · {STYLE_DISPLAY[question.type] || question.type}
        </span>
      </div>

      <h2 className="type-h2 question-card__prompt" data-testid="question-prompt">
        {question.prompt}
      </h2>

      {selectedKey === 'SKIP' ? (
        <p className="skip-badge" role="status">
          Marked as skipped — you may still choose an option or continue.
        </p>
      ) : null}

      <div
        role="radiogroup"
        aria-label={question.prompt}
        className="answer-list"
      >
        {question.options.map((opt, index) => (
          <AnswerOption
            key={opt.key}
            option={opt}
            index={index}
            selected={selectedKey === opt.key}
            onSelect={onSelect}
          />
        ))}
      </div>
    </article>
  );
}

export default QuestionCard;
