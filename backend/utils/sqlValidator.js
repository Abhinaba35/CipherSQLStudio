const DESTRUCTIVE_KEYWORDS = [
  'INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER',
  'TRUNCATE', 'GRANT', 'REVOKE', 'COMMIT', 'ROLLBACK',
  'SAVEPOINT', 'EXECUTE', 'EXEC', 'CALL'
];

const BLOCKED_PATTERNS = [
  /;\s*DROP/i,
  /;\s*DELETE/i,
  /;\s*INSERT/i,
  /;\s*UPDATE/i,
  /;\s*CREATE/i,
  /;\s*ALTER/i,
  /;\s*TRUNCATE/i,
  /pg_catalog/i,
  /information_schema/i,
  /COPY\s+FROM/i
];

/**
 * Validates SQL query for read-only operations
 * @param {string} sql - SQL query to validate
 * @returns {Object} { isValid: boolean, error?: string }
 */
export const validateSQL = (sql) => {
  if (!sql || typeof sql !== 'string') {
    return { isValid: false, error: 'SQL query is required' };
  }

  const trimmedSQL = sql.trim();

  if (trimmedSQL.length === 0) {
    return { isValid: false, error: 'SQL query cannot be empty' };
  }

  const statements = trimmedSQL.split(';').filter(s => s.trim().length > 0);
  if (statements.length > 1) {
    return { isValid: false, error: 'Multiple statements are not allowed. Please execute one query at a time.' };
  }

  const upperSQL = trimmedSQL.toUpperCase();
  for (const keyword of DESTRUCTIVE_KEYWORDS) {

    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(trimmedSQL)) {
      return {
        isValid: false,
        error: `Operation not allowed: ${keyword}. Only SELECT queries are permitted.`
      };
    }
  }

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(trimmedSQL)) {
      return {
        isValid: false,
        error: 'Query contains prohibited operations. Only read-only SELECT queries are allowed.'
      };
    }
  }

 
  if (!upperSQL.trim().startsWith('SELECT')) {
    return {
      isValid: false,
      error: 'Only SELECT queries are allowed. Please write a SELECT statement.'
    };
  }

  return { isValid: true };
};


export const sanitizeSQL = (sql) => {
  
  let sanitized = sql.replace(/--.*$/gm, '');
  sanitized = sanitized.replace(/\/\*[\s\S]*?\*\//g, '');
  sanitized = sanitized.trim();
  
  return sanitized;
};


