# Neighborhood Library Service - Take-Home Assignment

A full-stack library management system built with Python (FastAPI), PostgreSQL, and Next.js.

## Features

- **Book Management**: Create, update, delete, and list books
- **Member Management**: Create, update, delete, and list library members
- **Borrowing System**: Borrow and return books with due date tracking
- **Borrowing Records**: View all borrowing history and active loans
- **Validation**: Prevents borrowing unavailable books, duplicate emails, etc.
- **Real-time Updates**: Available copies automatically updated on borrow/return

## Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy
- **Database**: PostgreSQL 15
- **Frontend**: Next.js 14, React 18, TypeScript
- **Deployment**: Docker & Docker Compose

## Project Structure

```
library-service/
├── backend/
│   ├── main.py              # FastAPI application & REST endpoints
│   ├── models.py            # SQLAlchemy database models
│   ├── schemas.py           # Pydantic schemas for validation
│   ├── database.py          # Database connection setup
│   ├── init.sql             # Database initialization script
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile           # Backend Docker configuration
│   └── .env.example         # Environment variables template
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Main application UI
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles
│   ├── package.json         # Node dependencies
│   ├── tsconfig.json        # TypeScript configuration
│   └── Dockerfile           # Frontend Docker configuration
├── docker-compose.yml       # Multi-container orchestration
└── README.md               # This file
```

## Database Schema

### Books Table
- `id` (Primary Key)
- `title`, `author`, `isbn`
- `published_year`
- `total_copies`, `available_copies`
- `created_at`, `updated_at`

### Members Table
- `id` (Primary Key)
- `name`, `email` (unique), `phone`, `address`
- `membership_date`
- `created_at`, `updated_at`

### Borrowing Records Table
- `id` (Primary Key)
- `book_id` (Foreign Key → Books)
- `member_id` (Foreign Key → Members)
- `borrowed_date`, `due_date`, `returned_date`
- `status` (borrowed/returned)
- `created_at`, `updated_at`

## Setup Instructions

### Prerequisites
- Docker Desktop installed and running
- Ports 3000, 8000, and 5432 available

Docker Desktop includes Docker Engine, the Docker CLI, and Docker Compose. Use the modern Compose command with a space: `docker compose`.

### Option 1: Using Docker (Recommended)

1. **Clone/Extract the project**
   ```bash
   cd library-service
   ```

2. **Start all services**
   ```bash
   docker compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

4. **Stop the services**
   ```bash
   docker compose down
   ```

5. **Reset the database if needed**
   ```bash
   docker compose down -v
   docker compose up --build
   ```

### Option 2: Manual Setup (Without Docker)

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup PostgreSQL database**
   ```bash
   # Install PostgreSQL first, then create the app user and database
   createuser library_user --pwprompt
   createdb -O library_user library_db
   psql "postgresql://library_user:library_pass@localhost:5432/library_db" -f init.sql
   ```

5. **Configure environment**
   ```bash
   cp .env.example .env
   ```

   The default local database URL is:
   ```text
   postgresql://library_user:library_pass@localhost:5432/library_db
   ```

   Make sure the password you set for `library_user` matches `library_pass`, or update `DATABASE_URL` in `backend/.env`.

6. **Run the backend server**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Access the frontend**
   - Open http://localhost:3000 in your browser

## API Endpoints

### Books
- `POST /books/` - Create a new book
- `GET /books/` - List all books
- `GET /books/{book_id}` - Get a specific book
- `PUT /books/{book_id}` - Update a book
- `DELETE /books/{book_id}` - Delete a book

### Members
- `POST /members/` - Create a new member
- `GET /members/` - List all members
- `GET /members/{member_id}` - Get a specific member
- `PUT /members/{member_id}` - Update a member
- `DELETE /members/{member_id}` - Delete a member

### Borrowing Operations
- `POST /borrow/` - Borrow a book
- `POST /return/{borrow_id}` - Return a borrowed book
- `GET /borrowing-records/` - List all borrowing records
- `GET /borrowing-records/member/{member_id}` - Get member's borrowed books
- `GET /borrowing-records/active` - Get all active borrowings

## Testing the API

### Using the Interactive Swagger UI
Visit http://localhost:8000/docs to test all endpoints interactively.

### Using curl

**Create a book:**
```bash
curl -X POST "http://localhost:8000/books/" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Dune",
    "author": "Frank Herbert",
    "isbn": "978-0441172719",
    "published_year": 1965,
    "total_copies": 3,
    "available_copies": 3
  }'
```

**Create a member:**
```bash
curl -X POST "http://localhost:8000/members/" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-0101",
    "address": "123 Main St"
  }'
```

**Borrow a book:**
```bash
curl -X POST "http://localhost:8000/borrow/" \
  -H "Content-Type: application/json" \
  -d '{
    "book_id": 1,
    "member_id": 1,
    "due_date": "2026-05-20"
  }'
```

**Return a book:**
```bash
curl -X POST "http://localhost:8000/return/1"
```

**List all books:**
```bash
curl "http://localhost:8000/books/"
```

## Sample Data

The database is pre-populated with sample data:
- 5 books (The Great Gatsby, To Kill a Mockingbird, 1984, Pride and Prejudice, The Catcher in the Rye)
- 3 members (John Doe, Jane Smith, Bob Johnson)

## Error Handling

The API handles various error cases:
- ✅ Trying to borrow an unavailable book
- ✅ Attempting to create a member with duplicate email
- ✅ Returning an already returned book
- ✅ Invalid book/member IDs
- ✅ Input validation errors

## Notes

- Default borrow period can be set when borrowing (due_date field)
- Available copies are automatically updated on borrow/return
- Database constraints prevent invalid operations
- All timestamps are automatically managed
- Frontend refreshes data after each operation

## Troubleshooting

**Port already in use:**
```bash
# Change ports in docker-compose.yml if needed
```

**Database connection issues:**
```bash
# Ensure PostgreSQL is running
docker compose ps

# Check logs
docker compose logs postgres
```

**Frontend not connecting to backend:**
```bash
# Verify backend is running at http://localhost:8000
# Check NEXT_PUBLIC_API_URL in frontend environment
```

## Development

**View logs:**
```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f postgres
```

**Rebuild after changes:**
```bash
docker compose up --build
```

**Reset database:**
```bash
docker compose down -v
docker compose up --build
```

## Author

This project was created as a take-home assignment for a Neighborhood Library Service.
