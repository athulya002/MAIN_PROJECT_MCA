from passlib.context import CryptContext
from sqlalchemy import create_engine, text

# Generate correct hash
ctx = CryptContext(schemes=['bcrypt'])
new_hash = ctx.hash('admin123')
print(f"New hash: {new_hash}")

# Update database - change password below if needed
engine = create_engine('postgresql://postgres:2002@localhost/contentguard')
with engine.connect() as conn:
    conn.execute(text("UPDATE users SET hashed_password = :h WHERE username = 'admin'"), {"h": new_hash})
    conn.commit()
    print("Password updated successfully!")
    print("Login with: admin / admin123")