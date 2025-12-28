const ResultsTable = ({ data, error, executionTime }) => {
  if (error) {
    return (
      <div className="results-table__container">
        <div className="results-table__error">{error}</div>
      </div>
    );
  }

  if (!data || !data.rows || data.rows.length === 0) {
    return (
      <div className="results-table__container">
        <div className="results-table__empty">No results to display</div>
      </div>
    );
  }

  const columns = data.columns || Object.keys(data.rows[0] || {});

  return (
    <div className="results-table__container">
      <div className="results-table__header">
        <h3 className="results-table__title">Query Results</h3>
        {executionTime && (
          <span className="results-table__meta">Executed in {executionTime}</span>
        )}
      </div>
      <div className="results-table">
        <table className="results-table__table">
          <thead className="results-table__thead">
            <tr>
              {columns.map((col, index) => (
                <th key={index} className="results-table__th">
                  {typeof col === 'string' ? col : col.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="results-table__tbody">
            {data.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col, colIndex) => {
                  const colName = typeof col === 'string' ? col : col.name;
                  const value = row[colName];
                  return (
                    <td key={colIndex} className="results-table__td">
                      {value !== null && value !== undefined ? String(value) : 'NULL'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="results-table__meta" style={{ marginTop: '1rem', fontSize: '0.875rem' }}>
        {data.rowCount} row{data.rowCount !== 1 ? 's' : ''} returned
      </div>
    </div>
  );
};

export default ResultsTable;


