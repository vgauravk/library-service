from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta
import models
import schemas
from database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Library Management System API")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============= BOOK ENDPOINTS =============

@app.post("/books/", response_model=schemas.Book, status_code=201)
def create_book(book: schemas.BookCreate, db: Session = Depends(get_db)):
    db_book = models.Book(**book.model_dump())
    db.add(db_book)
    db.commit()
    db.refresh(db_book)
    return db_book

@app.get("/books/", response_model=List[schemas.Book])
def list_books(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    books = db.query(models.Book).offset(skip).limit(limit).all()
    return books

@app.get("/books/{book_id}", response_model=schemas.Book)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book

@app.put("/books/{book_id}", response_model=schemas.Book)
def update_book(book_id: int, book_update: schemas.BookUpdate, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    update_data = book_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(book, key, value)
    
    db.commit()
    db.refresh(book)
    return book

@app.delete("/books/{book_id}", status_code=204)
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    db.delete(book)
    db.commit()
    return None

# ============= MEMBER ENDPOINTS =============

@app.post("/members/", response_model=schemas.Member, status_code=201)
def create_member(member: schemas.MemberCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    existing_member = db.query(models.Member).filter(models.Member.email == member.email).first()
    if existing_member:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_member = models.Member(**member.model_dump())
    db.add(db_member)
    db.commit()
    db.refresh(db_member)
    return db_member

@app.get("/members/", response_model=List[schemas.Member])
def list_members(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    members = db.query(models.Member).offset(skip).limit(limit).all()
    return members

@app.get("/members/{member_id}", response_model=schemas.Member)
def get_member(member_id: int, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member

@app.put("/members/{member_id}", response_model=schemas.Member)
def update_member(member_id: int, member_update: schemas.MemberUpdate, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    
    update_data = member_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(member, key, value)
    
    db.commit()
    db.refresh(member)
    return member

@app.delete("/members/{member_id}", status_code=204)
def delete_member(member_id: int, db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    
    db.delete(member)
    db.commit()
    return None

# ============= BORROWING ENDPOINTS =============

@app.post("/borrow/", response_model=schemas.BorrowingRecord, status_code=201)
def borrow_book(borrow: schemas.BorrowingRecordCreate, db: Session = Depends(get_db)):
    # Check if book exists and is available
    book = db.query(models.Book).filter(models.Book.id == borrow.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    
    if book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="No copies available for borrowing")
    
    # Check if member exists
    member = db.query(models.Member).filter(models.Member.id == borrow.member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    
    # Create borrowing record
    db_borrow = models.BorrowingRecord(
        book_id=borrow.book_id,
        member_id=borrow.member_id,
        due_date=borrow.due_date,
        status="borrowed"
    )
    
    # Decrease available copies
    book.available_copies -= 1
    
    db.add(db_borrow)
    db.commit()
    db.refresh(db_borrow)
    return db_borrow

@app.post("/return/{borrow_id}", response_model=schemas.BorrowingRecord)
def return_book(borrow_id: int, db: Session = Depends(get_db)):
    # Find borrowing record
    borrow_record = db.query(models.BorrowingRecord).filter(
        models.BorrowingRecord.id == borrow_id
    ).first()
    
    if not borrow_record:
        raise HTTPException(status_code=404, detail="Borrowing record not found")
    
    if borrow_record.status == "returned":
        raise HTTPException(status_code=400, detail="Book already returned")
    
    # Update borrowing record
    borrow_record.status = "returned"
    borrow_record.returned_date = date.today()
    
    # Increase available copies
    book = db.query(models.Book).filter(models.Book.id == borrow_record.book_id).first()
    book.available_copies += 1
    
    db.commit()
    db.refresh(borrow_record)
    return borrow_record

@app.get("/borrowing-records/", response_model=List[schemas.BorrowingRecordWithDetails])
def list_borrowing_records(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    records = db.query(models.BorrowingRecord).offset(skip).limit(limit).all()
    return records

@app.get("/borrowing-records/member/{member_id}", response_model=List[schemas.BorrowingRecordWithDetails])
def get_member_borrowed_books(member_id: int, db: Session = Depends(get_db)):
    records = db.query(models.BorrowingRecord).filter(
        models.BorrowingRecord.member_id == member_id
    ).all()
    return records

@app.get("/borrowing-records/active", response_model=List[schemas.BorrowingRecordWithDetails])
def get_active_borrowings(db: Session = Depends(get_db)):
    records = db.query(models.BorrowingRecord).filter(
        models.BorrowingRecord.status == "borrowed"
    ).all()
    return records

@app.get("/")
def root():
    return {"message": "Library Management System API", "version": "1.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
