from database import engine
from models import Base

print("1. Dropping old tables (scans, users)...")
# This commands SQL to delete the tables completely
Base.metadata.drop_all(bind=engine)

print("2. Creating new tables with updated columns...")
# This rebuilds them using your NEW models.py code
Base.metadata.create_all(bind=engine)

print("✅ Database successfully wiped and updated!")