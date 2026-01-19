import os
import base64
import io
import cv2
import numpy as np
import uuid
import traceback
from datetime import datetime, timedelta
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from ultralytics import YOLO
from PIL import Image
from jose import JWTError, jwt
from dotenv import load_dotenv
from google.cloud import storage 
import models, database

# --- CONFIG ---
load_dotenv()
SECRET_KEY = os.getenv("SECRET_KEY", "fallback_secret")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
GCS_BUCKET_NAME = os.getenv("GCS_BUCKET_NAME") 

VALID_USERS = {
    "admin": "tomato12", "admin1": "tomato12", "admin2": "tomato12",
    "staff": "tomato12", "staff1": "tomato12", "staff2": "tomato12", "demo": "demo"
}

app = FastAPI()

# --- DATABASE SETUP ---
models.Base.metadata.create_all(bind=database.engine)

os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# --- LOAD MODELS ---
print("Loading Models...")
try:
    fruit_model = YOLO("best.pt")
    leaf_model = YOLO("leaf.pt")
except Exception as e:
    fruit_model = None
    leaf_model = None
    print(f"⚠️ Error loading models: {e}")

# --- URL HELPERS ---
def get_file_url(path_str):
    if not path_str: return ""
    if path_str.startswith("http"): return path_str 
    clean = path_str.replace("\\", "/") 
    return f"http://localhost:8000/{clean}"

# --- SECURITY ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None: raise HTTPException(status_code=401)
        return username
    except JWTError:
        raise HTTPException(status_code=401)

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_password = VALID_USERS.get(form_data.username)
    if not user_password or user_password != form_data.password:
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = create_access_token(data={"sub": form_data.username})
    return {"access_token": access_token, "token_type": "bearer", "username": form_data.username}

# --- GCS UPLOAD LOGIC (PERMANENT) ---
def upload_to_gcs(image_pil, filename, quality=95):
    """
    Uploads to GCS and returns a PERMANENT Public URL.
    This fixes the 'Access Denied' after 8 days issue.
    NOTE: Ensure your bucket has 'Storage Object Viewer' permission for 'allUsers'.
    """
    try:
        storage_client = storage.Client()
        bucket = storage_client.bucket(GCS_BUCKET_NAME)
        blob = bucket.blob(f"scans/{filename}") 

        img_byte_arr = io.BytesIO()
        image_pil.save(img_byte_arr, format='JPEG', quality=quality, optimize=True)
        img_byte_arr.seek(0)

        # Upload
        blob.upload_from_file(img_byte_arr, content_type='image/jpeg')
        
        # RETURN PERMANENT LINK
        return f"https://storage.googleapis.com/{GCS_BUCKET_NAME}/scans/{filename}"

    except Exception as e:
        print(f"❌ GCS Upload Error: {e}")
        raise e
    
def save_images_no_dupes(image_pil, base_name):
    """
    Saves ONLY the full resolution image. 
    NO Thumbnails -> Fixes the duplicate/4 images issue.
    """
    full_filename = f"{base_name}.jpg"

    # 1. Upload Full Image Only
    full_url = upload_to_gcs(image_pil, full_filename, quality=95)
    
    # Return the same URL for both fields to satisfy the DB schema
    return full_url, full_url

def get_real_ripeness(image_crop):
    if image_crop is None or image_crop.size == 0: return "not_ripe"
    hsv = cv2.cvtColor(image_crop, cv2.COLOR_BGR2HSV)
    lower1, upper1 = np.array([0, 50, 50]), np.array([10, 255, 255])
    lower2, upper2 = np.array([170, 50, 50]), np.array([180, 255, 255])
    mask = cv2.inRange(hsv, lower1, upper1) + cv2.inRange(hsv, lower2, upper2)
    total = image_crop.shape[0] * image_crop.shape[1]
    if total == 0: return "not_ripe"
    ratio = cv2.countNonZero(mask) / total
    if ratio > 0.50: return "ripe"
    elif ratio > 0.15: return "half-ripe"
    return "not_ripe"

# --- CORE PROCESSOR ---
def process_and_save(model, image_bytes, original_filename, db: Session, user: str, scan_type="fruit", is_seed=False):
    try:
        if model is None: raise Exception("Model not loaded")

        unique_id = str(uuid.uuid4())[:8]
        timestamp = datetime.now().strftime('%Y%m%d')
        base_name = f"{user}_{scan_type}_{timestamp}_{unique_id}"

        # 1. Save/Upload Original
        raw_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        # FIX: Call new function that DOES NOT create thumbnails
        orig_full, orig_thumb = save_images_no_dupes(raw_img, f"{base_name}_orig")

        # 2. Inference
        img_bgr = cv2.cvtColor(np.array(raw_img), cv2.COLOR_RGB2BGR)
        results = model(img_bgr, conf=0.25, iou=0.50, imgsz=640)[0]
        
        detections = []
        diseases = []
        counts = {"healthy": 0, "diseases": 0, "ripe": 0, "half_ripe": 0, "not_ripe": 0}
        final_boxes = []

        for box in results.boxes:
            cls_name = model.names[int(box.cls)]
            conf = float(box.conf)
            x1, y1, x2, y2 = map(int, box.xyxy[0])

            if scan_type == "fruit":
                if cls_name in ['ripe', 'half-ripe', 'not_ripe', 'Healthy Tomato']:
                    h, w, _ = img_bgr.shape
                    y1_c, y2_c = max(0, y1), min(h, y2)
                    x1_c, x2_c = max(0, x1), min(w, x2)
                    crop = img_bgr[y1_c:y2_c, x1_c:x2_c]
                    real_status = get_real_ripeness(crop)
                    counts[real_status.replace('-', '_')] += 1
                    cls_name = real_status 
                else:
                    counts['diseases'] += 1
                    diseases.append(cls_name)
            else:
                if "healthy" in cls_name.lower(): counts['healthy'] += 1
                else:
                    counts['diseases'] += 1
                    diseases.append(cls_name)

            detections.append({"class": cls_name, "conf": round(conf, 2)})
            final_boxes.append(((x1, y1, x2, y2), cls_name, conf))

        annotated = img_bgr.copy()
        for (box_coords, name, conf) in final_boxes:
            x1, y1, x2, y2 = box_coords
            is_good = "healthy" in name.lower() or name == "ripe"
            color = (0, 255, 0) if is_good else (0, 0, 255)
            if name == "half-ripe": color = (0, 165, 255)
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 3)
            cv2.putText(annotated, f"{name}", (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

        annotated_pil = Image.fromarray(cv2.cvtColor(annotated, cv2.COLOR_BGR2RGB))
        # FIX: Call new function that DOES NOT create thumbnails
        pred_full, pred_thumb = save_images_no_dupes(annotated_pil, f"{base_name}_pred")

        db_scan = models.Scan(
            filename=original_filename,
            original_path=orig_full, original_thumb_path=orig_thumb,   
            processed_path=pred_full, processed_thumb_path=pred_thumb,  
            scan_type=scan_type,
            is_seed=is_seed,
            is_healthy=(counts['diseases'] == 0),
            disease_found=(diseases[0] if diseases else "None"),
            details={"type": scan_type, "detections": detections, "counts": counts},
            owner=user 
        )
        db.add(db_scan)
        db.commit()
        db.refresh(db_scan)
        return db_scan

    except Exception as e:
        print(f"🔥 CRITICAL ERROR: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# --- ENDPOINTS ---

@app.get("/dataset/original")
def get_original_dataset(page: int = 1, limit: int = 9, filter_type: str = "all", db: Session = Depends(database.get_db)):
    offset = (page - 1) * limit
    
    # UPDATE: Removed .filter(models.Scan.is_seed == True)
    # Now this returns ALL original images (dataset + user uploads)
    query = db.query(models.Scan)
    
    if filter_type != "all":
        query = query.filter(models.Scan.scan_type == filter_type)
    total = query.count()
    scans = query.order_by(models.Scan.id.desc()).offset(offset).limit(limit).all()
    
    return {
        "page": page, "total": total,
        "data": [{"id": s.id, "url": get_file_url(s.original_thumb_path), "type": s.scan_type, "uploaded_by": s.owner} for s in scans]
    }

@app.get("/dataset/detected")
def get_detected_dataset(page: int = 1, limit: int = 9, filter_type: str = "all", db: Session = Depends(database.get_db)):
    offset = (page - 1) * limit
    
    # UPDATE: Removed .filter(models.Scan.is_seed == True)
    # Now this returns ALL detected images (dataset + user uploads)
    query = db.query(models.Scan)
    
    if filter_type != "all":
        query = query.filter(models.Scan.scan_type == filter_type)
    total = query.count()
    scans = query.order_by(models.Scan.id.desc()).offset(offset).limit(limit).all()
    
    return {
        "page": page, "total": total,
        "data": [{"id": s.id, "url": get_file_url(s.processed_thumb_path), "type": s.scan_type, "disease": s.disease_found, "healthy": s.is_healthy} for s in scans]
    }

@app.post("/upload")
def upload_fruit(is_seed: bool = Query(False), file: UploadFile = File(...), current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scan = process_and_save(fruit_model, file.file.read(), file.filename, db, current_user, "fruit", is_seed)
    response = scan.__dict__.copy()
    response['file_path'] = get_file_url(scan.processed_thumb_path)
    if '_sa_instance_state' in response: del response['_sa_instance_state']
    return response

@app.post("/detect/leaf")
def upload_leaf(is_seed: bool = Query(False), file: UploadFile = File(...), current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scan = process_and_save(leaf_model, file.file.read(), file.filename, db, current_user, "leaf", is_seed)
    response = scan.__dict__.copy()
    response['file_path'] = get_file_url(scan.processed_thumb_path)
    if '_sa_instance_state' in response: del response['_sa_instance_state']
    return response

@app.post("/webcam")
def webcam_fruit(data: dict, current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scan = process_and_save(fruit_model, base64.b64decode(data['image'].split(",", 1)[1]), "webcam.jpg", db, current_user, "fruit", is_seed=False)
    return {**scan.__dict__, "file_path": get_file_url(scan.processed_thumb_path)}

@app.post("/detect/leaf/webcam")
def webcam_leaf(data: dict, current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scan = process_and_save(leaf_model, base64.b64decode(data['image'].split(",", 1)[1]), "webcam.jpg", db, current_user, "leaf", is_seed=False)
    return {**scan.__dict__, "file_path": get_file_url(scan.processed_thumb_path)}

@app.get("/history")
def get_history(current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scans = db.query(models.Scan).filter(models.Scan.owner == current_user, models.Scan.is_seed == False).order_by(models.Scan.id.desc()).all()
    result = []
    for s in scans:
        item = s.__dict__.copy()
        item['file_path'] = get_file_url(s.processed_thumb_path)
        if '_sa_instance_state' in item: del item['_sa_instance_state']
        result.append(item)
    return result

@app.delete("/history/{scan_id}")
def delete_scan(scan_id: int, current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id, models.Scan.owner == current_user).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    
    db.delete(scan)
    db.commit()
    return {"message": "Deleted successfully"}

@app.get("/stats")
def get_stats(current_user: str = Depends(get_current_user), db: Session = Depends(database.get_db)):
    query = db.query(models.Scan).filter(models.Scan.owner == current_user, models.Scan.is_seed == False)
    total = query.count()
    healthy = query.filter(models.Scan.is_healthy == True).count()
    recent_items = query.order_by(models.Scan.id.desc()).limit(5).all()
    recent_scans = []
    for s in recent_items:
        item = s.__dict__.copy()
        if '_sa_instance_state' in item: del item['_sa_instance_state']
        recent_scans.append(item)
    return {"total_scans": total, "healthy_count": healthy, "disease_count": total - healthy, "recent_scans": recent_scans}

@app.get("/force-reset-db")
def force_reset_db(db: Session = Depends(database.get_db)):
    try:
        db.execute(text("DROP TABLE IF EXISTS scans CASCADE;"))
        db.execute(text("DROP TABLE IF EXISTS users CASCADE;"))
        db.commit()
        models.Base.metadata.create_all(bind=database.engine)
        return {"message": "Database successfully wiped and rebuilt."}
    except Exception as e: return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)