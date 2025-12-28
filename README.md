# CipherSQLStudio

A SQL practice platform for learning and mastering SQL queries. Built as an educational tool that provides assignments, query execution in sandboxed environments, and AI-powered hints.

## Architecture Overview

### System Design Principles

1. **Educational Focus**: Platform designed for learning, not production query execution
2. **Security First**: Read-only queries, schema isolation, SQL injection prevention
3. **Sandboxed Execution**: Each assignment runs in isolated PostgreSQL schemas
4. **Hint-Only AI**: LLM provides conceptual guidance, never complete solutions

### Tech Stack

**Frontend:**
- React.js 19
- Vite
- Monaco Editor (SQL syntax highlighting)
- SCSS (BEM methodology, mobile-first)
- React Router
- Axios
- React Hot Toast

**Backend:**
- Node.js + Express 5
- PostgreSQL (query execution with schema isolation)
- MongoDB Atlas (assignment metadata)
- Gemini AI (hint generation)
- Helmet (security)
- Express Rate Limit

## Project Structure

```
cipherSQLStudio/
├── backend/
│   ├── config/          # Database connections
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic (Gemini, etc.)
│   ├── utils/           # Utilities (SQL validator)
│   ├── middleware/      # Express middleware
│   └── index.js        # Server entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client
│   │   └── styles/      # SCSS architecture
│   └── ...
└── README.md
```

## Setup Instructions

**Quick Start**: See [SETUP.md](./SETUP.md) for detailed step-by-step instructions.

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- MongoDB Atlas account (or local MongoDB)
- Gemini API key

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   # .env file is already created, edit it with your credentials
   # Or copy from example:
   cp .env.example .env
   ```
   
   Edit `.env` with your credentials:
   - `MONGODB_URI`: Your MongoDB connection string
   - `POSTGRES_*`: PostgreSQL credentials
   - `GEMINI_API_KEY`: Your Gemini API key

4. **Set up PostgreSQL database:**
   ```sql
   CREATE DATABASE cipher_sql_studio;
   ```

5. **Seed assignments (creates 4 assignments with sample data):**
   ```bash
   npm run seed
   ```
   
   This will:
   - Create 4 assignments in MongoDB
   - Create 4 PostgreSQL schemas (assignment_1, assignment_2, etc.)
   - Insert sample tables and data for each assignment

6. **Start the server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional):**
   ```bash
   # .env file is already created
   # Edit if your backend runs on different port
   ```
   
   Default: `VITE_API_URL=http://localhost:5000/api`

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

## Database Setup

### Seeding Assignments

**The easiest way**: Use the seed script to create all 4 assignments:

```bash
cd backend
npm run seed
```

This script will:
1. Connect to MongoDB and PostgreSQL
2. Create 4 assignments in MongoDB:
   - Find High Salary Employees (Beginner)
   - Department-wise Employee Count (Intermediate)
   - Total Order Value per Customer (Intermediate)
   - Highest Paid Employee (Advanced)
3. Create 4 PostgreSQL schemas (`assignment_1` through `assignment_4`)
4. Create tables and insert sample data for each assignment

### Manual Setup (Optional)

If you want to create assignments manually, see the seed script (`backend/scripts/seed-assignments.js`) for the data structure.

**IMPORTANT**: Assignments and sample data must be pre-inserted. The seed script handles this automatically.

## Security Features

### SQL Validation
- **Read-only enforcement**: Only SELECT queries allowed
- **Keyword blocking**: Prevents INSERT, UPDATE, DELETE, DROP, etc.
- **Multiple statement prevention**: Blocks SQL injection via semicolons
- **Schema isolation**: Queries execute in assignment-specific schemas

### API Security
- **Rate limiting**: Prevents abuse of query and hint endpoints
- **Helmet**: Protects against common web vulnerabilities
- **CORS**: Configured for frontend origin only
- **Error sanitization**: Internal errors never exposed to clients

## Design System

### Color Palette
- **Primary**: Indigo (#6366f1) - Actions, links
- **Secondary**: Emerald (#10b981) - Success states
- **Background**: Slate 900 (#0f172a) - Main background
- **Cards**: Slate 800 (#1e293b) - Secondary surfaces
- **Text**: Slate 100-400 - Various text hierarchies

### Responsive Breakpoints
- **Mobile**: 320px - 639px (1 column)
- **Tablet**: 640px - 1023px (2 columns)
- **Desktop**: 1024px - 1280px (3 columns)

### BEM Naming Convention
All CSS classes follow BEM (Block Element Modifier):
- `.button` (Block)
- `.button--primary` (Modifier)
- `.button__icon` (Element)

## API Endpoints

### Assignments
- `GET /api/assignments` - Get all active assignments
- `GET /api/assignments/:id` - Get assignment by ID

### Query Execution
- `POST /api/query/execute` - Execute SQL query
  ```json
  {
    "assignmentId": "string",
    "sql": "SELECT * FROM employees",
    "userId": "string (optional)"
  }
  ```

### Hints
- `POST /api/hint` - Get AI hint
  ```json
  {
    "assignmentId": "string",
    "userQuery": "string (optional)",
    "errorMessage": "string (optional)"
  }
  ```

## Testing the Platform

1. **Start both servers:**
   - Backend: `http://localhost:5000`
   - Frontend: `http://localhost:5173`

2. **Create a test assignment** in MongoDB

3. **Set up PostgreSQL schema** with sample data

4. **Access the frontend** and select an assignment

5. **Write and execute SQL queries**

6. **Request hints** to see AI guidance

## Key Features

**Assignment Management**: Browse and select SQL assignments  
**SQL Editor**: Monaco Editor with syntax highlighting  
**Query Execution**: Sandboxed PostgreSQL query execution  
**Results Display**: Formatted table results  
**AI Hints**: Conceptual guidance (no solutions)  
**Responsive Design**: Mobile-first, works on all devices  
**Security**: Read-only queries, schema isolation  

## Notes for Interview Discussion

### Architecture Decisions

1. **Why MongoDB for metadata?**
   - Flexible schema for assignment definitions
   - Easy to add new fields without migrations
   - Separate from query execution data

2. **Why PostgreSQL for queries?**
   - Industry standard for SQL
   - Schema isolation via `search_path`
   - Robust query execution engine

3. **Why schema isolation?**
   - Prevents cross-assignment data access
   - Allows same table names across assignments
   - Better security and organization

4. **Why hint-only AI?**
   - Preserves learning intent
   - Encourages problem-solving
   - Educational platform, not answer generator

### Security Considerations

- SQL injection prevention via validation + parameterized queries
- Read-only enforcement at multiple layers
- Rate limiting to prevent abuse
- Error message sanitization
- Schema isolation for data protection

## Contributing

This is an educational project. When extending:

1. Maintain the "hint, not solution" principle
2. Keep security as a priority
3. Follow BEM naming conventions
4. Ensure mobile-first responsive design
5. Add comments explaining architectural decisions

## License

Educational project for CipherSchools assignment.

---

