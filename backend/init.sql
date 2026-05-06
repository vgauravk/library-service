-- Database initialization script for Library Management System

-- Drop tables if they exist (for clean setup)
DROP TABLE IF EXISTS borrowing_records CASCADE;
DROP TABLE IF EXISTS members CASCADE;
DROP TABLE IF EXISTS books CASCADE;

-- Books table
CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(20) UNIQUE,
    published_year INTEGER,
    total_copies INTEGER NOT NULL DEFAULT 1,
    available_copies INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_available_copies CHECK (available_copies >= 0 AND available_copies <= total_copies)
);

-- Members table
CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    membership_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Borrowing records table
CREATE TABLE borrowing_records (
    id SERIAL PRIMARY KEY,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    borrowed_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    returned_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_borrowing_book_id ON borrowing_records(book_id);
CREATE INDEX idx_borrowing_member_id ON borrowing_records(member_id);
CREATE INDEX idx_borrowing_status ON borrowing_records(status);

-- Sample data for testing
INSERT INTO books (title, author, isbn, published_year, total_copies, available_copies) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', '978-0743273565', 1925, 3, 3),
('To Kill a Mockingbird', 'Harper Lee', '978-0061120084', 1960, 2, 2),
('1984', 'George Orwell', '978-0451524935', 1949, 4, 4),
('Pride and Prejudice', 'Jane Austen', '978-0141439518', 1813, 2, 2),
('The Catcher in the Rye', 'J.D. Salinger', '978-0316769174', 1951, 2, 2);

INSERT INTO members (name, email, phone, address) VALUES
('John Doe', 'john.doe@email.com', '555-0101', '123 Main St, Springfield'),
('Jane Smith', 'jane.smith@email.com', '555-0102', '456 Oak Ave, Springfield'),
('Bob Johnson', 'bob.johnson@email.com', '555-0103', '789 Pine Rd, Springfield');
