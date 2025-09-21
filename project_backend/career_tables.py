from fastapi import APIRouter, Depends
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session
from .database import get_db

router = APIRouter()

@router.get("/career-tables")
def list_non_empty_career_tables(db: Session = Depends(get_db)):
    inspector = inspect(db.bind)
    tables = inspector.get_table_names()

    non_empty_tables = []
    for table in tables:
        # ✅ filter: only tables ending with "career"
        if table.endswith("career"):
            count = db.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
            if count > 0:
                non_empty_tables.append({
                    "table_name": table,
                    "row_count": count
                })

    return {"career_tables": non_empty_tables}
