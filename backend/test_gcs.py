import os
from google.cloud import storage
from dotenv import load_dotenv

# Load config
load_dotenv()
BUCKET_NAME = os.getenv("GCS_BUCKET_NAME")
CREDENTIALS_FILE = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")

print(f"🔍 Testing Bucket: '{BUCKET_NAME}'")
print(f"🔑 Using Keys: '{CREDENTIALS_FILE}'")

def run_test():
    try:
        # 1. Connect
        if not os.path.exists(CREDENTIALS_FILE):
            print("❌ ERROR: Key file not found!")
            return

        client = storage.Client()
        bucket = client.bucket(BUCKET_NAME)

        # 2. Check if Bucket Exists
        if not bucket.exists():
            print("❌ ERROR: Bucket does not exist! Check .env name.")
            return
        print("✅ Bucket found.")

        # 3. Upload a Test File
        blob = bucket.blob("test_file.txt")
        blob.upload_from_string("This is a test file to verify public access.")
        print("✅ Uploaded 'test_file.txt' successfully.")

        # 4. Check Public Link
        public_url = f"https://storage.googleapis.com/{BUCKET_NAME}/test_file.txt"
        print(f"🌍 Trying Public URL: {public_url}")
        
        # 5. Verify Access (Simulate a user)
        import requests
        resp = requests.get(public_url)
        
        if resp.status_code == 200:
            print("🎉 SUCCESS! Your bucket is Public and working.")
            print("   Content:", resp.text)
        elif resp.status_code == 403:
            print("❌ FAIL: Access Denied (403).")
            print("   Solution: Go to Console > Permissions > Add 'allUsers' with role 'Storage Object Viewer'.")
        elif resp.status_code == 404:
            print("❌ FAIL: Not Found (404). The file didn't upload correctly.")
        else:
            print(f"❌ FAIL: Status Code {resp.status_code}")

    except Exception as e:
        print(f" CRITICAL ERROR: {e}")

if __name__ == "__main__":
    run_test()
