const HintPanel = ({ hint, isLoading }) => {
  if (!hint && !isLoading) {
    return null;
  }

  return (
    <div className="hint-panel">
      <div className="hint-panel__header">
        <h3 className="hint-panel__title">
          <span className="hint-panel__icon">💡</span>
          AI Hint
        </h3>
      </div>
      <div className="hint-panel__content">
        {isLoading ? (
          <div className="hint-panel__loading">Generating hint...</div>
        ) : (
          <p>{hint}</p>
        )}
      </div>
    </div>
  );
};

export default HintPanel;


