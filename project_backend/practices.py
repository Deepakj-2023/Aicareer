from sqlalchemy import Column, Integer, String, JSON, Text
from db import Base, engine  # Use Base and engine from your MySQL setup

class Practice(Base):
    __tablename__ = "practices"
    
    id = Column(Integer, primary_key=True, index=True)
    domain_name = Column(String(100), nullable=False)
    title = Column(String(255))
    type = Column(String(100))
    difficulty = Column(String(50))
    duration = Column(String(50))
    deadline = Column(String(50))
    status = Column(String(50), default="pending")
    progress = Column(Integer, default=0)
    description = Column(Text, nullable=True)
    concepts = Column(JSON, nullable=True)
    mock_test_topics = Column(JSON, nullable=True)
    test_score = Column(Integer, default=0)

# ✅ Create table if it doesn't exist
Base.metadata.create_all(bind=engine)
