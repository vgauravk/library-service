from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, datetime

# Book Schemas
class BookBase(BaseModel):
    title: str
    author: str
    isbn: Optional[str] = None
    published_year: Optional[int] = None
    total_copies: int = 1
    available_copies: int = 1

class BookCreate(BookBase):
    pass

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    published_year: Optional[int] = None
    total_copies: Optional[int] = None
    available_copies: Optional[int] = None

class Book(BookBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Member Schemas
class MemberBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None

class MemberCreate(MemberBase):
    pass

class MemberUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class Member(MemberBase):
    id: int
    membership_date: date
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Borrowing Record Schemas
class BorrowingRecordBase(BaseModel):
    book_id: int
    member_id: int

class BorrowingRecordCreate(BorrowingRecordBase):
    due_date: date

class BorrowingRecordReturn(BaseModel):
    returned_date: date

class BorrowingRecord(BorrowingRecordBase):
    id: int
    borrowed_date: date
    due_date: date
    returned_date: Optional[date] = None
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Response with nested data
class BorrowingRecordWithDetails(BorrowingRecord):
    book: Book
    member: Member
    
    class Config:
        from_attributes = True
