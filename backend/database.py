from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from motor.motor_asyncio import AsyncIOMotorClient
import os

POSTGRES_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/japandb")
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

# Postgres Setup
engine = create_engine(POSTGRES_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Mongo Setup
mongo_client = AsyncIOMotorClient(MONGO_URL)
mongo_db = mongo_client["japandb"]
def get_mongo():
    return mongo_db
