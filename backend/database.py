import psycopg2.pool
from config import Config
from functools import wraps
from flask import session, jsonify

pool = psycopg2.pool.SimpleConnectionPool(
    minconn=1, maxconn=10, dsn=Config.DATABASE_URL
)


def get_connection():
    conn = pool.getconn()
    try:
        yield conn
    finally:
        pool.putconn(conn)


def execute_query(query, params=None, fetch=True):
    conn = pool.getconn()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, params or ())
            if fetch:
                columns = [desc[0] for desc in cursor.description]
                return [dict(zip(columns, row)) for row in cursor.fetchall()]
            conn.commit()
            return cursor.rowcount
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        pool.putconn(conn)


def execute_query_one(query, params=None):
    conn = pool.getconn()
    try:
        with conn.cursor() as cursor:
            cursor.execute(query, params or ())
            result = cursor.fetchone()
            if result:
                columns = [desc[0] for desc in cursor.description]
                return dict(zip(columns, result))
            return None
    finally:
        pool.putconn(conn)


def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)

    return decorated_function


def init_db():
    try:
        with open("queries/init_db.sql", "r") as f:
            execute_query(f.read(), fetch=False)
        print("Database initialized successfully")
        seed_db()
    except Exception as e:
        print(f"Error initializing database: {e}")


def seed_db():
    try:
        with open("queries/seed_db.sql", "r") as f:
            execute_query(f.read(), fetch=False)
        print("Database seeded successfully")
    except Exception as e:
        print(f"Error seeding database: {e}")
