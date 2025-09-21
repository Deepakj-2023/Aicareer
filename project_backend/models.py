from sqlalchemy import Column, Integer, String, Text, JSON
from db import Base

class BaseCareerStage(Base):
    __abstract__ = True

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255))
    duration = Column(String(100), default="2-3 months")
    status = Column(String(50), default="upcoming")
    skills = Column(JSON)  # List of skills
    concepts = Column(Text)
    description = Column(Text)
    mock_test_topics = Column(JSON, default=[])
    test_score = Column(Integer, default=0)  # % score
