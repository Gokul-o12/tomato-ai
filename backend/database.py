from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# --- CONFIGURATION ---
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE_NAME
# 1. 'postgres' is usually the default user.
# 2. Change 'YOUR_PASSWORD' to the password you set during installation.
# 3. 'localhost' is your computer.
# 4. '5432' is the default port.
# 5. 'tomato_db' is the database we created in Step 1.

SQLALCHEMY_DATABASE_URL = "postgresql://postgres:sholas%40123@localhost:5432/tomato_db"

# Create the Engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL
    # NOTE: We REMOVED 'connect_args={"check_same_thread": False}' 
    # because that is for SQLite only. Postgres doesn't need it.
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()