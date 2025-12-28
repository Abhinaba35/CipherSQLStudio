import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assignmentAPI } from '../services/api';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'beginner',
    schemaName: '',
    tags: '',
    tables: [
      {
        tableName: '',
        columns: [
          { columnName: '', dataType: 'VARCHAR' }
        ],
        rows: []
      }
    ]
  });

  const [loading, setLoading] = useState(false);

  const dataTypes = [
    'INTEGER', 'VARCHAR', 'TEXT', 'DECIMAL', 'NUMERIC', 
    'FLOAT', 'DOUBLE', 'DATE', 'TIMESTAMP', 'BOOLEAN'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTableChange = (tableIndex, field, value) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex] = {
        ...newTables[tableIndex],
        [field]: value
      };
      return { ...prev, tables: newTables };
    });
  };

  const handleColumnChange = (tableIndex, columnIndex, field, value) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex].columns[columnIndex] = {
        ...newTables[tableIndex].columns[columnIndex],
        [field]: value
      };
      return { ...prev, tables: newTables };
    });
  };

  const addTable = () => {
    setFormData(prev => ({
      ...prev,
      tables: [
        ...prev.tables,
        {
          tableName: '',
          columns: [{ columnName: '', dataType: 'VARCHAR' }],
          rows: []
        }
      ]
    }));
  };

  const removeTable = (tableIndex) => {
    setFormData(prev => ({
      ...prev,
      tables: prev.tables.filter((_, index) => index !== tableIndex)
    }));
  };

  const addColumn = (tableIndex) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex].columns.push({
        columnName: '',
        dataType: 'VARCHAR'
      });
      return { ...prev, tables: newTables };
    });
  };

  const removeColumn = (tableIndex, columnIndex) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex].columns = newTables[tableIndex].columns.filter(
        (_, index) => index !== columnIndex
      );
      return { ...prev, tables: newTables };
    });
  };

  const addSampleRow = (tableIndex) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      const columns = newTables[tableIndex].columns;
      const newRow = {};
      columns.forEach(col => {
        if (col.columnName) {
          newRow[col.columnName] = '';
        }
      });
      newTables[tableIndex].rows = [...newTables[tableIndex].rows, newRow];
      return { ...prev, tables: newTables };
    });
  };

  const handleRowChange = (tableIndex, rowIndex, columnName, value) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex].rows[rowIndex][columnName] = value;
      return { ...prev, tables: newTables };
    });
  };

  const removeRow = (tableIndex, rowIndex) => {
    setFormData(prev => {
      const newTables = [...prev.tables];
      newTables[tableIndex].rows = newTables[tableIndex].rows.filter(
        (_, index) => index !== rowIndex
      );
      return { ...prev, tables: newTables };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (!formData.schemaName.trim()) {
      toast.error('Schema name is required');
      return;
    }
    if (formData.tables.length === 0) {
      toast.error('At least one table is required');
      return;
    }

    
    for (let i = 0; i < formData.tables.length; i++) {
      const table = formData.tables[i];
      if (!table.tableName.trim()) {
        toast.error(`Table ${i + 1}: Table name is required`);
        return;
      }
      if (table.columns.length === 0 || table.columns.some(col => !col.columnName.trim())) {
        toast.error(`Table ${i + 1}: All columns must have names`);
        return;
      }
    }

    try {
      setLoading(true);

      
      const assignmentData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        difficulty: formData.difficulty,
        schemaName: formData.schemaName.trim(),
        tables: formData.tables.map(table => ({
          tableName: table.tableName.trim(),
          columns: table.columns.map(col => ({
            columnName: col.columnName.trim(),
            dataType: col.dataType
          })),
          rows: table.rows.map(row => {
            const cleanRow = {};
            table.columns.forEach(col => {
              const colName = col.columnName.trim();
              let value = row[colName];
              
              if (col.dataType === 'INTEGER' || col.dataType === 'INT') {
                value = value ? parseInt(value) : null;
              } else if (col.dataType === 'DECIMAL' || col.dataType === 'NUMERIC' || 
                         col.dataType === 'FLOAT' || col.dataType === 'DOUBLE') {
                value = value ? parseFloat(value) : null;
              } else if (col.dataType === 'BOOLEAN' || col.dataType === 'BOOL') {
                value = value === 'true' || value === true || value === '1';
              }
              
              cleanRow[colName] = value;
            });
            return cleanRow;
          })
        })),
        tags: formData.tags 
          ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
          : []
      };

      const response = await assignmentAPI.create(assignmentData);
      
      toast.success('Assignment created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Failed to create assignment');
      console.error('Error creating assignment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main">
      <div className="container">
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="card__header">
            <h1 className="card__title">Create New Assignment</h1>
            <p className="card__subtitle">Add a new SQL practice assignment with sample data</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card__header">
              <h2 className="card__title">Basic Information</h2>
            </div>
            <div className="card__body">
              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="title" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Title *
                </label>
                <input
                  id="title"
                  type="text"
                  className="input"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., Find High Salary Employees"
                  required
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Description *
                </label>
                <textarea
                  id="description"
                  className="input"
                  rows="4"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe what students need to do..."
                  required
                />
              </div>

              <div style={{ marginBottom: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="difficulty" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Difficulty *
                  </label>
                  <select
                    id="difficulty"
                    className="input"
                    value={formData.difficulty}
                    onChange={(e) => handleInputChange('difficulty', e.target.value)}
                    required
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="schemaName" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    Schema Name *
                  </label>
                  <input
                    id="schemaName"
                    type="text"
                    className="input"
                    value={formData.schemaName}
                    onChange={(e) => handleInputChange('schemaName', e.target.value)}
                    placeholder="e.g., employees_db"
                    required
                  />
                  <small style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    Will be prefixed with "assignment_"
                  </small>
                </div>
              </div>

              <div>
                <label htmlFor="tags" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Tags (comma-separated)
                </label>
                <input
                  id="tags"
                  type="text"
                  className="input"
                  value={formData.tags}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                  placeholder="e.g., SELECT, WHERE, JOIN"
                />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="card__title">Database Tables *</h2>
              <button
                type="button"
                className="button button--outline button--small"
                onClick={addTable}
              >
                + Add Table
              </button>
            </div>
            <div className="card__body">
              {formData.tables.map((table, tableIndex) => (
                <div key={tableIndex} className="card" style={{ marginBottom: '1.5rem', background: 'var(--color-bg-tertiary)' }}>
                  <div className="card__header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ flex: 1, marginRight: '1rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Table Name *
                      </label>
                      <input
                        type="text"
                        className="input"
                        value={table.tableName}
                        onChange={(e) => handleTableChange(tableIndex, 'tableName', e.target.value)}
                        placeholder="e.g., employees"
                        required
                      />
                    </div>
                    {formData.tables.length > 1 && (
                      <button
                        type="button"
                        className="button button--danger button--small"
                        onClick={() => removeTable(tableIndex)}
                      >
                        Remove Table
                      </button>
                    )}
                  </div>

                  <div className="card__body">
                    {/* Columns */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <label style={{ fontWeight: '500' }}>Columns *</label>
                        <button
                          type="button"
                          className="button button--outline button--small"
                          onClick={() => addColumn(tableIndex)}
                        >
                          + Add Column
                        </button>
                      </div>
                      {table.columns.map((column, colIndex) => (
                        <div key={colIndex} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <input
                            type="text"
                            className="input"
                            value={column.columnName}
                            onChange={(e) => handleColumnChange(tableIndex, colIndex, 'columnName', e.target.value)}
                            placeholder="Column name"
                            required
                          />
                          <select
                            className="input"
                            value={column.dataType}
                            onChange={(e) => handleColumnChange(tableIndex, colIndex, 'dataType', e.target.value)}
                          >
                            {dataTypes.map(dt => (
                              <option key={dt} value={dt}>{dt}</option>
                            ))}
                          </select>
                          {table.columns.length > 1 && (
                            <button
                              type="button"
                              className="button button--danger button--small"
                              onClick={() => removeColumn(tableIndex, colIndex)}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <label style={{ fontWeight: '500' }}>Sample Data (Optional)</label>
                        <button
                          type="button"
                          className="button button--outline button--small"
                          onClick={() => addSampleRow(tableIndex)}
                        >
                          + Add Row
                        </button>
                      </div>
                      {table.rows.length > 0 && (
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', fontSize: '0.875rem' }}>
                            <thead>
                              <tr>
                                {table.columns.map((col, idx) => (
                                  <th key={idx} style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                    {col.columnName || `Column ${idx + 1}`}
                                  </th>
                                ))}
                                <th style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border)' }}></th>
                              </tr>
                            </thead>
                            <tbody>
                              {table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                  {table.columns.map((col, colIndex) => (
                                    <td key={colIndex} style={{ padding: '0.5rem' }}>
                                      <input
                                        type="text"
                                        className="input"
                                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                                        value={row[col.columnName] || ''}
                                        onChange={(e) => handleRowChange(tableIndex, rowIndex, col.columnName, e.target.value)}
                                        placeholder={col.dataType === 'INTEGER' ? '123' : 'value'}
                                      />
                                    </td>
                                  ))}
                                  <td style={{ padding: '0.5rem' }}>
                                    <button
                                      type="button"
                                      className="button button--danger button--small"
                                      onClick={() => removeRow(tableIndex, rowIndex)}
                                    >
                                      ×
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="button button--outline"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button button--primary"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default AdminPage;

