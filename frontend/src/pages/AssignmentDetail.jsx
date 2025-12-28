import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentAPI, queryAPI, hintAPI } from '../services/api';
import SQLEditor from '../components/SQLEditor';
import ResultsTable from '../components/ResultsTable';
import HintPanel from '../components/HintPanel';
import SampleDataPanel from '../components/SampleDataPanel';
import toast from 'react-hot-toast';

const AssignmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [sql, setSql] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [executionTime, setExecutionTime] = useState(null);
  const [hint, setHint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        setLoading(true);
        const response = await assignmentAPI.getById(id);
        setAssignment(response.data);
      } catch (error) {
        toast.error(error.message || 'Failed to load assignment');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAssignment();
    }
  }, [id, navigate]);

  const handleExecute = async () => {
    if (!sql.trim()) {
      toast.error('Please write a SQL query first');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResults(null);

      const response = await queryAPI.execute({
        assignmentId: id,
        sql: sql.trim(),
      });

      setResults(response.data);
      setExecutionTime(response.data.executionTime);
      toast.success('Query executed successfully!');
    } catch (error) {
      setError(error.message || 'Query execution failed');
      setResults(null);
      toast.error(error.message || 'Query execution failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGetHint = async () => {
    try {
      setHintLoading(true);
      setHint(null);

      const response = await hintAPI.getHint({
        assignmentId: id,
        userQuery: sql.trim() || null,
        errorMessage: error || null,
      });

      setHint(response.data.hint);
      toast.success('Hint generated!');
    } catch (error) {
      toast.error(error.message || 'Failed to generate hint');
    } finally {
      setHintLoading(false);
    }
  };

  if (loading && !assignment) {
    return (
      <main className="main">
        <div className="container">
          <h1>Loading assignment...</h1>
        </div>
      </main>
    );
  }

  if (!assignment) {
    return null;
  }

  return (
    <main className="main">
      <div className="container">
        {/* Assignment Header */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card__header">
            <h1 className="card__title">{assignment.title}</h1>
            <span
              className={`assignment-card__badge assignment-card__badge--${assignment.difficulty}`}
              style={{ display: 'inline-block', marginTop: '0.5rem' }}
            >
              {assignment.difficulty}
            </span>
          </div>
          <div className="card__body">
            <p style={{ lineHeight: '1.75', color: 'var(--color-text-secondary)' }}>
              {assignment.description}
            </p>
          </div>
        </div>

        <SampleDataPanel assignmentId={id} />

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card__header">
            <h2 className="card__title">SQL Editor</h2>
          </div>
          <div className="card__body">
            <SQLEditor value={sql} onChange={setSql} height="400px" />
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                className="button button--primary"
                onClick={handleExecute}
                disabled={loading || !sql.trim()}
              >
                {loading ? 'Executing...' : '▶ Execute Query'}
              </button>
              <button
                className="button button--outline"
                onClick={handleGetHint}
                disabled={hintLoading}
              >
                {hintLoading ? 'Generating...' : '💡 Get Hint'}
              </button>
              <button
                className="button button--outline"
                onClick={() => setSql('')}
                disabled={loading}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
        {results && (
          <ResultsTable
            data={results}
            error={null}
            executionTime={executionTime}
          />
        )}

        {error && !results && (
          <div className="results-table__container">
            <div className="results-table__error">{error}</div>
          </div>
        )}

        <HintPanel hint={hint} isLoading={hintLoading} />
      </div>
    </main>
  );
};

export default AssignmentDetail;


