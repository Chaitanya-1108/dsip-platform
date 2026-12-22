import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), '..', '..', 'database', 'dsip_platform.db')
con = sqlite3.connect(db_path)
cur = con.cursor()

cols = [c[1] for c in cur.execute('PRAGMA table_info(users)').fetchall()]
print('Existing columns:', cols)

if 'role' not in cols:
    cur.execute("ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user'")
    print("Added role column to users table.")

cur.execute("UPDATE users SET role = 'admin' WHERE email = 'demo@dsip.ai'")
con.commit()

users = cur.execute("SELECT id, name, email, role FROM users").fetchall()
print("Current users:", users)
con.close()
