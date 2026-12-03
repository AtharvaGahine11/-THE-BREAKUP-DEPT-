export function AnswerOption({ option, index, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      data-testid={`answer-option-${option.key}`}
      className={`answer-option ${selected ? 'answer-option--selected' : ''}`}
      onClick={() => onSelect(option.key)}
    >
      <span className="answer-option__key" aria-hidden="true">
        {option.key}
      </span>
      <span className="answer-option__label">{option.label}</span>
      <span className="answer-option__hint" aria-hidden="true">
        {index + 1}
      </span>
    </button>
  );
}

export default AnswerOption;
