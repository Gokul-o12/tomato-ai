import sqlite3

# Connect to the database
conn = sqlite3.connect('tomato.db')
cursor = conn.cursor()

# Get all table names
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
print("Tables:", cursor.fetchall())

print("-" * 20)

# Get data from 'scans' table
try:
    cursor.execute("SELECT id, is_healthy, disease_found, filename FROM scans")
    rows = cursor.fetchall()
    print("DATA IN SCANS TABLE:")
    for row in rows:
        print(row)
except:
    print("Table 'scans' not found yet.")

conn.close()