import { useEffect, useState } from 'react';
import { sampleDataAPI } from '../services/api';

const SampleDataPanel = ({ assignmentId }) => {
  const [sampleData, setSampleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedTables, setExpandedTables] = useState({});

  useEffect(() => {
    const fetchSampleData = async () => {
      if (!assignmentId) return;

      try {
        setLoading(true);
        const response = await sampleDataAPI.getByAssignmentId(assignmentId);
        setSampleData(response.data);
        
        const firstTable = Object.keys(response.data)[0];
        if (firstTable) {
          setExpandedTables({ [firstTable]: true });
        }
      } catch (error) {
        console.error('Error fetching sample data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSampleData();
  }, [assignmentId]);

  const toggleTable = (tableName) => {
    setExpandedTables(prev => ({
      ...prev,
      [tableName]: !prev[tableName]
    }));
  };

  if (loading) {
    return (
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card__body">
          <p>Loading sample data...</p>
        </div>
      </div>
    );
  }

  if (!sampleData || Object.keys(sampleData).length === 0) {
    return null;
  }

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <div className="card__header">
        <h2 className="card__title">Sample Data</h2>
        <p className="card__subtitle" style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
          Preview of data available in the database tables
        </p>
      </div>
      <div className="card__body">
        {Object.entries(sampleData).map(([tableName, data]) => (
          <div key={tableName} style={{ marginBottom: '1.5rem' }}>
            <button
              onClick={() => toggleTable(tableName)}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'var(--color-bg-tertiary)',
                border: '1px solid var(--color-border)',
                borderRadius: '0.5rem',
                color: 'var(--color-text-primary)',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem'
              }}
            >
              <span>{tableName}</span>
              <span>{expandedTables[tableName] ? '▼' : '▶'}</span>
            </button>
            
            {expandedTables[tableName] && data.columns && data.columns.length > 0 && (
              <div style={{ overflowX: 'auto', marginTop: '0.5rem' }}>
                <table style={{ width: '100%', fontSize: '0.875rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--color-bg-tertiary)' }}>
                      {data.columns.map((col, idx) => (
                        <th
                          key={idx}
                          style={{
                            padding: '0.5rem',
                            textAlign: 'left',
                            border: '1px solid var(--color-border)',
                            fontWeight: '600'
                          }}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows && data.rows.length > 0 ? (
                      data.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {data.columns.map((col, colIdx) => (
                            <td
                              key={colIdx}
                              style={{
                                padding: '0.5rem',
                                border: '1px solid var(--color-border)',
                                color: 'var(--color-text-secondary)'
                              }}
                            >
                              {row[col] !== null && row[col] !== undefined ? String(row[col]) : 'NULL'}
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={data.columns.length}
                          style={{
                            padding: '1rem',
                            textAlign: 'center',
                            color: 'var(--color-text-muted)'
                          }}
                        >
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {data.rows && data.rows.length >= 10 && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                    Showing first 10 rows...
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SampleDataPanel;

