import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey.trim() === '') {
  console.warn('GEMINI_API_KEY is not set. Hint generation will be disabled.');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const generateHint = async ({
  assignmentDescription,
  tableSchemas,
  userQuery = null,
  errorMessage = null
}) => {
  if (!genAI || !apiKey) {
    return 'Hint generation is currently unavailable. Please check your API configuration.';
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    let tablesContext = '';
    if (tableSchemas && tableSchemas.length > 0) {
      tablesContext = '\n\nAvailable tables and their columns:\n';
      tableSchemas.forEach(table => {
        tablesContext += `- ${table.tableName}: ${table.columns.join(', ')}\n`;
      });
    }

    let prompt = `You are a SQL learning assistant for CipherSQLStudio, an educational SQL practice platform.

CRITICAL RULES - YOU MUST FOLLOW THESE:
1. Provide CONCEPTUAL GUIDANCE and HINTS ONLY
2. NEVER write complete SQL queries or solutions
3. NEVER show full SELECT statements
4. Focus on explaining SQL concepts, table relationships, and approach
5. Guide the student to discover the solution themselves

Assignment Description: ${assignmentDescription}
${tablesContext}`;

    if (userQuery) {
      prompt += `\n\nStudent's current query:\n${userQuery}`;
    }

    if (errorMessage) {
      prompt += `\n\nError encountered:\n${errorMessage}\n\nProvide guidance on what might be wrong conceptually.`;
    } else {
      prompt += `\n\nProvide a helpful conceptual hint to guide the student. Focus on:\n- Which tables might need to be joined\n- What filtering conditions might be needed\n- What aggregate functions could be useful\n- General SQL concepts relevant to this problem`;
    }

    prompt += `\n\nRemember: Give hints and concepts, NOT complete SQL code.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const hint = response.text();

    const cleanedHint = removeSQLFromHint(hint);

    return cleanedHint;
  } catch (error) {
    if (error.message && error.message.includes('API key not valid')) {
      console.error('Gemini API key is invalid. Please check your GEMINI_API_KEY in .env file.');
      return 'Hint generation is unavailable due to invalid API key. Please contact the administrator.';
    }
    console.error('Gemini API error:', error);
    throw new Error('Failed to generate hint. Please try again.');
  }
};

const removeSQLFromHint = (hint) => {
  let cleaned = hint;
  const selectPattern = /SELECT\s+[\s\S]*?FROM\s+[\w\s,]+(?:WHERE\s+[\s\S]*?)?(?:GROUP\s+BY\s+[\s\S]*?)?(?:ORDER\s+BY\s+[\s\S]*?)?(?:LIMIT\s+\d+)?/gi;
  cleaned = cleaned.replace(selectPattern, '[SQL query removed - focus on concepts]');
  return cleaned.trim();
};


