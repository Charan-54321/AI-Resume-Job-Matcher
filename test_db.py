
from database import engine, Base
from models import User, Resume


def create_tables():
    try:
        Base.metadata.create_all(bind=engine)
        print("Database connection successful!")
        print("Tables created or already exist.")

    except Exception as error:
        print("Database setup failed.")
        print("Error:", error)


if __name__ == "__main__":
    create_tables()
