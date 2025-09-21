from sqlalchemy import Table
from sqlalchemy.orm import mapper
from db import Base, engine
from models import BaseCareerStage

model_cache = {}

def create_dynamic_career_model(domain: str):
    domain_table_name = f"{domain.lower().replace(' ', '_')}_career"

    if domain_table_name in model_cache:
        return model_cache[domain_table_name]

    class_attrs = {
        '__tablename__': domain_table_name,
        '__table_args__': {'extend_existing': True}
    }

    model = type(f"{domain.title().replace(' ', '')}CareerStage", (BaseCareerStage,), class_attrs)

    Base.metadata.create_all(bind=engine, tables=[model.__table__])
    model_cache[domain_table_name] = model
    return model
