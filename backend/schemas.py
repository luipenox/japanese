from pydantic import BaseModel

class UserCreate(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class WordCreate(BaseModel):
    kanji: str
    hiragana: str
    czech_meaning: str
    context: str

class WordResponse(WordCreate):
    id: str
    user_id: int
