from sqlalchemy import Column, Integer, String, Boolean, JSON, DateTime
from sqlalchemy.sql import func
from database import Base

class Scan(Base):
    __tablename__ = "scans"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # --- IMAGES ---
    original_path = Column(String)       
    original_thumb_path = Column(String) 
    processed_path = Column(String)      
    processed_thumb_path = Column(String)
    
    # --- METADATA ---
    scan_type = Column(String, index=True) # "fruit" or "leaf"
    is_seed = Column(Boolean, default=False, index=True) # <--- NEW: True=Dataset, False=User History
    
    filename = Column(String)
    is_healthy = Column(Boolean)
    disease_found = Column(String)
    details = Column(JSON)
    owner = Column(String, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())