'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  published_year?: number;
  total_copies: number;
  available_copies: number;
}

interface Member {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  membership_date: string;
}

interface BorrowingRecord {
  id: number;
  book_id: number;
  member_id: number;
  borrowed_date: string;
  due_date: string;
  returned_date?: string;
  status: string;
  book: Book;
  member: Member;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [borrowingRecords, setBorrowingRecords] = useState<BorrowingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Book form state
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    published_year: '',
    total_copies: '1',
    available_copies: '1',
  });

  // Member form state
  const [memberForm, setMemberForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });

  // Borrow form state
  const [borrowForm, setBorrowForm] = useState({
    book_id: '',
    member_id: '',
    due_date: '',
  });

  useEffect(() => {
    fetchBooks();
    fetchMembers();
    fetchBorrowingRecords();
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const fetchBooks = async () => {
    try {
      const response = await axios.get(`${API_URL}/books/`);
      setBooks(response.data);
    } catch (error) {
      console.error('Error fetching books:', error);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API_URL}/members/`);
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchBorrowingRecords = async () => {
    try {
      const response = await axios.get(`${API_URL}/borrowing-records/`);
      setBorrowingRecords(response.data);
    } catch (error) {
      console.error('Error fetching borrowing records:', error);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...bookForm,
        published_year: bookForm.published_year ? parseInt(bookForm.published_year) : null,
        total_copies: parseInt(bookForm.total_copies),
        available_copies: parseInt(bookForm.available_copies),
        isbn: bookForm.isbn || null,
      };
      await axios.post(`${API_URL}/books/`, payload);
      showMessage('success', 'Book created successfully!');
      setBookForm({ title: '', author: '', isbn: '', published_year: '', total_copies: '1', available_copies: '1' });
      fetchBooks();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error creating book');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...memberForm,
        phone: memberForm.phone || null,
        address: memberForm.address || null,
      };
      await axios.post(`${API_URL}/members/`, payload);
      showMessage('success', 'Member created successfully!');
      setMemberForm({ name: '', email: '', phone: '', address: '' });
      fetchMembers();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error creating member');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        book_id: parseInt(borrowForm.book_id),
        member_id: parseInt(borrowForm.member_id),
        due_date: borrowForm.due_date,
      };
      await axios.post(`${API_URL}/borrow/`, payload);
      showMessage('success', 'Book borrowed successfully!');
      setBorrowForm({ book_id: '', member_id: '', due_date: '' });
      fetchBooks();
      fetchBorrowingRecords();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error borrowing book');
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (borrowId: number) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/return/${borrowId}`);
      showMessage('success', 'Book returned successfully!');
      fetchBooks();
      fetchBorrowingRecords();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error returning book');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (bookId: number) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_URL}/books/${bookId}`);
      showMessage('success', 'Book deleted successfully!');
      fetchBooks();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error deleting book');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (memberId: number) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_URL}/members/${memberId}`);
      showMessage('success', 'Member deleted successfully!');
      fetchMembers();
    } catch (error: any) {
      showMessage('error', error.response?.data?.detail || 'Error deleting member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="header">
        <div className="container">
          <h1>📚 Neighborhood Library Service</h1>
        </div>
      </div>

      <div className="container">
        {message && (
          <div className={`alert alert-${message.type === 'success' ? 'success' : 'error'}`}>
            {message.text}
          </div>
        )}

        <div className="tabs">
          <button className={`tab ${activeTab === 'books' ? 'active' : ''}`} onClick={() => setActiveTab('books')}>
            Books
          </button>
          <button className={`tab ${activeTab === 'members' ? 'active' : ''}`} onClick={() => setActiveTab('members')}>
            Members
          </button>
          <button className={`tab ${activeTab === 'borrow' ? 'active' : ''}`} onClick={() => setActiveTab('borrow')}>
            Borrow/Return
          </button>
          <button className={`tab ${activeTab === 'records' ? 'active' : ''}`} onClick={() => setActiveTab('records')}>
            Borrowing Records
          </button>
        </div>

        {/* BOOKS TAB */}
        {activeTab === 'books' && (
          <div>
            <div className="card">
              <h2 style={{ marginBottom: '20px' }}>Add New Book</h2>
              <form onSubmit={handleCreateBook}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Title *</label>
                    <input
                      type="text"
                      required
                      value={bookForm.title}
                      onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Author *</label>
                    <input
                      type="text"
                      required
                      value={bookForm.author}
                      onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>ISBN</label>
                    <input
                      type="text"
                      value={bookForm.isbn}
                      onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Published Year</label>
                    <input
                      type="number"
                      value={bookForm.published_year}
                      onChange={(e) => setBookForm({ ...bookForm, published_year: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Total Copies *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={bookForm.total_copies}
                      onChange={(e) => setBookForm({ ...bookForm, total_copies: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Available Copies *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={bookForm.available_copies}
                      onChange={(e) => setBookForm({ ...bookForm, available_copies: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Book'}
                </button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ marginBottom: '20px' }}>All Books</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Title</th>
                      <th>Author</th>
                      <th>ISBN</th>
                      <th>Year</th>
                      <th>Total Copies</th>
                      <th>Available</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="empty-state">No books found</td>
                      </tr>
                    ) : (
                      books.map((book) => (
                        <tr key={book.id}>
                          <td>{book.id}</td>
                          <td>{book.title}</td>
                          <td>{book.author}</td>
                          <td>{book.isbn || 'N/A'}</td>
                          <td>{book.published_year || 'N/A'}</td>
                          <td>{book.total_copies}</td>
                          <td>
                            <span className={`badge ${book.available_copies > 0 ? 'badge-success' : 'badge-warning'}`}>
                              {book.available_copies}
                            </span>
                          </td>
                          <td>
                            <div className="actions">
                              <button
                                className="btn btn-danger"
                                onClick={() => handleDeleteBook(book.id)}
                                disabled={loading}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MEMBERS TAB */}
        {activeTab === 'members' && (
          <div>
            <div className="card">
              <h2 style={{ marginBottom: '20px' }}>Add New Member</h2>
              <form onSubmit={handleCreateMember}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      required
                      value={memberForm.name}
                      onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      required
                      value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={memberForm.phone}
                      onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <textarea
                      value={memberForm.address}
                      onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Member'}
                </button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ marginBottom: '20px' }}>All Members</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Member Since</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="empty-state">No members found</td>
                      </tr>
                    ) : (
                      members.map((member) => (
                        <tr key={member.id}>
                          <td>{member.id}</td>
                          <td>{member.name}</td>
                          <td>{member.email}</td>
                          <td>{member.phone || 'N/A'}</td>
                          <td>{member.address || 'N/A'}</td>
                          <td>{new Date(member.membership_date).toLocaleDateString()}</td>
                          <td>
                            <div className="actions">
                              <button
                                className="btn btn-danger"
                                onClick={() => handleDeleteMember(member.id)}
                                disabled={loading}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* BORROW/RETURN TAB */}
        {activeTab === 'borrow' && (
          <div>
            <div className="card">
              <h2 style={{ marginBottom: '20px' }}>Borrow a Book</h2>
              <form onSubmit={handleBorrowBook}>
                <div className="form-group">
                  <label>Select Book *</label>
                  <select
                    required
                    value={borrowForm.book_id}
                    onChange={(e) => setBorrowForm({ ...borrowForm, book_id: e.target.value })}
                  >
                    <option value="">-- Select a book --</option>
                    {books.filter(b => b.available_copies > 0).map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.title} by {book.author} (Available: {book.available_copies})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Select Member *</label>
                  <select
                    required
                    value={borrowForm.member_id}
                    onChange={(e) => setBorrowForm({ ...borrowForm, member_id: e.target.value })}
                  >
                    <option value="">-- Select a member --</option>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    required
                    value={borrowForm.due_date}
                    onChange={(e) => setBorrowForm({ ...borrowForm, due_date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? 'Processing...' : 'Borrow Book'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* BORROWING RECORDS TAB */}
        {activeTab === 'records' && (
          <div className="card">
            <h2 style={{ marginBottom: '20px' }}>Borrowing Records</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Book</th>
                    <th>Member</th>
                    <th>Borrowed Date</th>
                    <th>Due Date</th>
                    <th>Returned Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {borrowingRecords.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="empty-state">No borrowing records found</td>
                    </tr>
                  ) : (
                    borrowingRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.id}</td>
                        <td>{record.book.title}</td>
                        <td>{record.member.name}</td>
                        <td>{new Date(record.borrowed_date).toLocaleDateString()}</td>
                        <td>{new Date(record.due_date).toLocaleDateString()}</td>
                        <td>{record.returned_date ? new Date(record.returned_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <span className={`badge ${record.status === 'returned' ? 'badge-success' : 'badge-info'}`}>
                            {record.status}
                          </span>
                        </td>
                        <td>
                          {record.status === 'borrowed' && (
                            <button
                              className="btn btn-success"
                              onClick={() => handleReturnBook(record.id)}
                              disabled={loading}
                            >
                              Return
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
