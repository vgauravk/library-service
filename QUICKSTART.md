# Quick Start Guide

## Get Started in 3 Steps

### 1. Start the Application
```bash
cd library-service
docker-compose up --build
```

### 2. Access the Application
- **Frontend**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **API**: http://localhost:8000

### 3. Use the System
The application comes with sample data pre-loaded:
- 5 books ready to borrow
- 3 registered members

## What You Can Do

### Manage Books
- Add new books with title, author, ISBN, year, and copies
- View all books and their availability
- Delete books from the system

### Manage Members
- Register new library members
- View all members
- Update member information
- Delete members

### Borrow & Return
- Borrow available books (automatically decreases available copies)
- Set due dates for returns
- Return borrowed books (automatically increases available copies)
- View all borrowing history
- Track active loans

## Testing the API

Visit http://localhost:8000/docs for interactive API documentation where you can test all endpoints directly.

## Stop the Application
```bash
docker-compose down
```

## Reset Everything (Clean Database)
```bash
docker-compose down -v
docker-compose up --build
```

That's it! You're ready to manage your neighborhood library.
