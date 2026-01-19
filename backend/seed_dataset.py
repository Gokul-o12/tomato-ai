# import os
# import requests

# # CONFIG
# API_URL = "http://localhost:8000"
# USERNAME = "admin"      # Uses the hardcoded user in main.py
# PASSWORD = "tomato12"   

# def get_token():
#     """Log in to get token"""
#     print(f"🔑 Logging in as {USERNAME}...")
#     resp = requests.post(f"{API_URL}/token", data={"username": USERNAME, "password": PASSWORD})
#     if resp.status_code != 200:
#         print(f"❌ Login Failed! {resp.text}")
#         exit()
#     return resp.json()["access_token"]

# def upload_folder(token, folder_path, endpoint):
#     """Uploads all images in a folder to the API"""
#     if not os.path.exists(folder_path):
#         print(f"⚠️ Folder not found: {folder_path}")
#         return

#     files = os.listdir(folder_path)
#     headers = {"Authorization": f"Bearer {token}"}
    
#     print(f"📂 Processing {folder_path}...")
#     count = 0
#     for file in files:
#         if file.lower().endswith(('.png', '.jpg', '.jpeg')):
#             file_path = os.path.join(folder_path, file)
#             with open(file_path, "rb") as f:
#                 print(f"   ⬆️ Uploading {file}...", end=" ")
#                 resp = requests.post(
#                     f"{API_URL}{endpoint}", 
#                     headers=headers, 
#                     files={"file": f}
#                 )
#                 if resp.status_code == 200:
#                     print("✅ Done")
#                     count += 1
#                 else:
#                     print(f"❌ Failed: {resp.text}")
#     print(f"✨ Uploaded {count} images from {folder_path}")

# if __name__ == "__main__":
#     print("🚀 Starting Dataset Seeder (Hardcoded Auth)...")
    
#     # 1. Login
#     token = get_token()
#     print("✅ Logged in.")
    
#     # 2. Upload Fruits
#     upload_folder(token, "dataset_source/fruit", "/upload")
    
#     # 3. Upload Leaves
#     upload_folder(token, "dataset_source/leaf", "/detect/leaf")
        
#     print("🎉 Seeding Complete! Thumbnails generated.")

















# import os
# import requests

# API_URL = "http://localhost:8000"
# USERNAME = "admin"
# PASSWORD = "tomato12"   

# def get_token():
#     print(f"🔑 Logging in as {USERNAME}...")
#     resp = requests.post(f"{API_URL}/token", data={"username": USERNAME, "password": PASSWORD})
#     if resp.status_code != 200:
#         print(f"❌ Login Failed! {resp.text}")
#         exit()
#     return resp.json()["access_token"]

# def upload_folder(token, folder_path, endpoint):
#     if not os.path.exists(folder_path):
#         print(f"⚠️ Folder not found: {folder_path}")
#         return

#     files = os.listdir(folder_path)
#     headers = {"Authorization": f"Bearer {token}"}
    
#     # ADDED: ?is_seed=true param
#     url = f"{API_URL}{endpoint}?is_seed=true"
    
#     print(f"📂 Processing {folder_path} -> {url}")
#     count = 0
#     for file in files:
#         if file.lower().endswith(('.png', '.jpg', '.jpeg')):
#             file_path = os.path.join(folder_path, file)
#             with open(file_path, "rb") as f:
#                 print(f"   ⬆️ Uploading {file}...", end=" ")
#                 resp = requests.post(url, headers=headers, files={"file": f})
#                 if resp.status_code == 200:
#                     print("✅ Done")
#                     count += 1
#                 else:
#                     print(f"❌ Failed: {resp.text}")
#     print(f"✨ Uploaded {count} images from {folder_path}")

# if __name__ == "__main__":
#     print("🚀 Starting Dataset Seeder...")
#     token = get_token()
#     upload_folder(token, "dataset_source/fruit", "/upload")
#     upload_folder(token, "dataset_source/leaf", "/detect/leaf")
#     print("🎉 Seeding Complete!")






import os
import requests
import time
from sqlalchemy.orm import Session
import models, database

# --- CONFIG ---
API_URL = "http://localhost:8000"
USERNAME = "admin"
PASSWORD = "tomato12"
SOURCE_DIR = "dataset_source"

# --- 1. LOGIN HELPER ---
def get_token():
    print(f"🔑 Logging in as {USERNAME}...")
    try:
        resp = requests.post(f"{API_URL}/token", data={"username": USERNAME, "password": PASSWORD})
        if resp.status_code != 200:
            print(f"❌ Login Failed! Is the backend running? {resp.text}")
            exit()
        return resp.json()["access_token"]
    except Exception as e:
        print(f"❌ Connection Error: {e}")
        exit()

# --- 2. WIPE HELPER ---
def wipe_existing_dataset():
    """
    Connects directly to DB to remove old 'seed' (dataset) records.
    Does NOT delete User History.
    """
    print("\n🗑️  Wiping OLD dataset records from Database...")
    db: Session = database.SessionLocal()
    try:
        # Delete only rows where is_seed = True
        num_deleted = db.query(models.Scan).filter(models.Scan.is_seed == True).delete()
        db.commit()
        print(f"✅ Removed {num_deleted} old dataset records.")
    except Exception as e:
        print(f"❌ Error wiping DB: {e}")
        db.rollback()
    finally:
        db.close()

# --- 3. UPLOAD HELPER ---
def upload_folder(token, folder_name, endpoint):
    folder_path = os.path.join(SOURCE_DIR, folder_name)
    
    if not os.path.exists(folder_path):
        print(f"⚠️  Folder not found: {folder_path}. Skipping.")
        return

    files = [f for f in os.listdir(folder_path) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
    headers = {"Authorization": f"Bearer {token}"}
    
    # URL with is_seed=true param
    url = f"{API_URL}{endpoint}?is_seed=true"
    
    print(f"\n📂 Processing '{folder_name}' ({len(files)} images) -> {endpoint}")
    
    count = 0
    for i, filename in enumerate(files):
        file_path = os.path.join(folder_path, filename)
        
        try:
            with open(file_path, "rb") as f:
                print(f"   [{i+1}/{len(files)}] ⬆️  Uploading {filename}...", end=" ")
                resp = requests.post(url, headers=headers, files={"file": f})
                
                if resp.status_code == 200:
                    print("✅ Done")
                    count += 1
                else:
                    print(f"❌ Failed: {resp.text}")
        except Exception as e:
            print(f"   ❌ Error: {e}")
            
    print(f"✨ Successfully uploaded {count} images from {folder_name}")

# --- MAIN EXECUTION ---
if __name__ == "__main__":
    print("🚀 Starting Dataset Seeder (Phase-2 Refresh)...")
    
    # 1. Get Authentication Token
    token = get_token()
    
    # 2. Wipe Old Data First
    wipe_existing_dataset()
    
    # 3. Upload New Fruit Images
    upload_folder(token, "fruit", "/upload")
    
    # 4. Upload New Leaf Images
    upload_folder(token, "leaf", "/detect/leaf")
    
    print("\n🎉 Dataset Refresh Complete! Check your Frontend now.")