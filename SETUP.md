# Quick Setup Guide

## Prerequisites

1. **Node.js 18+** and npm installed
2. **PostgreSQL 14+** installed and running
3. **MongoDB Atlas** account (or local MongoDB)
4. **Gemini API Key** from [Google AI Studio](https://makersuite.google.com/app/apikey)

## Step 1: Backend Setup

### 1.1 Install Dependencies
```bash
cd backend
npm install
```

### 1.2 Configure Environment Variables

Create a `.env` file in the `backend` folder:

```bash
cp .env.example .env
# Or create manually
```

Edit `.env` with your credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# MongoDB Configuration
# Replace with your MongoDB Atlas connection string
MONGODB_URI=abcdefgh
# OR for local MongoDB: mongodb://localhost:27017/cipher_sql_studio

# PostgreSQL Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=cipher_sql_studio
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_postgres_password

# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here
```

### 1.3 Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE cipher_sql_studio;

# Exit psql
\q
```

### 1.4 Seed Assignments

This will create 4 assignments in MongoDB and corresponding PostgreSQL schemas with sample data:

```bash
npm run seed
```

You should see output like:
```
Connected to MongoDB
Connected to PostgreSQL
Processing assignments...
[1/4] Find High Salary Employees
  Created schema: assignment_1
  Created table: employees
  Inserted 4 rows into employees
  Created assignment in MongoDB: ...
...
All assignments seeded successfully!
```

## Step 2: Frontend Setup

### 2.1 Install Dependencies
```bash
cd frontend
npm install
```

### 2.2 Configure Environment Variables (Optional)

Create a `.env` file in the `frontend` folder:

```env
# Backend API URL (default: http://localhost:5000/api)
VITE_API_URL=http://localhost:5000/api
```

**Note**: If your backend runs on the default port (5000), you can skip this step.

## Step 3: Start the Application

### Terminal 1: Start Backend
```bash
cd backend
npm start
# Or for development with auto-reload:
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB: Connected
PostgreSQL: Connected
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Step 4: Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

You should see 4 assignments:
1. **Find High Salary Employees** (Beginner)
2. **Department-wise Employee Count** (Intermediate)
3. **Total Order Value per Customer** (Intermediate)
4. **Highest Paid Employee** (Advanced)

## Testing the Platform

1. **Click on an assignment** (e.g., "Find High Salary Employees")
2. **Write a SQL query** in the Monaco editor:
   ```sql
   SELECT * FROM employees WHERE salary > 50000;
   ```
3. **Click "Execute Query"** to see results
4. **Click "Get Hint"** to receive AI-powered guidance

## Troubleshooting

### MongoDB Connection Error
- Verify your `MONGODB_URI` is correct
- Check if MongoDB Atlas IP whitelist includes your IP
- For local MongoDB, ensure the service is running

### PostgreSQL Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Ensure database exists: `psql -U postgres -l`

### Gemini API Error
- Verify your API key is correct
- Check API quota/limits
- Ensure internet connection is active

### Frontend Can't Connect to Backend
- Verify backend is running on port 5000
- Check `VITE_API_URL` in frontend `.env`
- Check CORS settings in backend (should allow `http://localhost:5173`)

## Next Steps

- Read `ARCHITECTURE.md` for design decisions
- Read `README.md` for detailed documentation
- Customize assignments by editing `backend/scripts/seed-assignments.js`

---



