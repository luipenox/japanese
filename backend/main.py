from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import models, schemas, auth, database
from typing import List
from bson import ObjectId

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5188", "http://127.0.0.1:5188"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to create tables
@app.on_event("startup")
def on_startup():
    import time
    from sqlalchemy.exc import OperationalError
    max_retries = 5
    for i in range(max_retries):
        try:
            models.Base.metadata.create_all(bind=database.engine)
            print("Database initialized successfully.")
            break
        except OperationalError:
            print(f"Database connection failed. Retrying ({i+1}/{max_retries})...")
            if i < max_retries - 1:
                time.sleep(3)
            else:
                raise

@app.post("/api/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/user/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# Dictionary routes (using MongoDB)
@app.get("/api/words", response_model=List[schemas.WordResponse])
async def get_my_words(current_user: models.User = Depends(auth.get_current_user)):
    db = database.get_mongo()
    cursor = db["user_words"].find({"user_id": current_user.id})
    words = await cursor.to_list(length=1000)
    for w in words:
        w["id"] = str(w["_id"])
        w.pop("_id", None)
    return words

@app.post("/api/words", response_model=schemas.WordResponse)
async def add_word(word: schemas.WordCreate, current_user: models.User = Depends(auth.get_current_user)):
    db = database.get_mongo()
    word_dict = word.dict()
    word_dict["user_id"] = current_user.id
    result = await db["user_words"].insert_one(word_dict)
    word_dict["id"] = str(result.inserted_id)
    word_dict.pop("_id", None)
    return word_dict

@app.delete("/api/words/{word_id}")
async def delete_word(word_id: str, current_user: models.User = Depends(auth.get_current_user)):
    db = database.get_mongo()
    result = await db["user_words"].delete_one({"_id": ObjectId(word_id), "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Word not found")
    return {"message": "Word removed successfully"}

# Global words route
@app.get("/api/global-words")
async def get_global_words():
    db = database.get_mongo()
    cursor = db["global_words"].find()
    words = await cursor.to_list(length=1000)
    for w in words:
        w["id"] = str(w["_id"])
        w.pop("_id", None)
    return words

@app.get("/api/admin/scraper-status")
async def get_scraper_status():
    db = database.get_mongo()
    status = await db["scraper_status"].find_one({"_id": "current_status"})
    if status:
        status.pop("_id", None)
    return status or {"status": "unknown"}

@app.post("/api/scraper/run")
async def run_scraper():
    return {"message": "Scraper je nyní samostatná služba a běží automaticky na pozadí."}
