# /home/deepak/Desktop/Aicareer/project_backend/schemas.py

from pydantic import BaseModel, Field
from typing import List, Optional

class CareerStageSchema(BaseModel):
    # 'title' should be Optional[str] because the DB might return None for some entries
    title: Optional[str] = Field(None, title="Title", description="The title of the career stage")

    # The other fields can have default values if they might be missing
    duration: Optional[str] = "2-3 months"
    status: Optional[str] = "upcoming"
    
    # 'skills' and 'mock_test_topics' are lists of strings
    skills: List[str] = []
    mock_test_topics: List[str] = []
    
    # This is the key fix: 'concepts' must be a List[str] to match the data
    concepts: List[str] = []
    
    description: Optional[str] = None
    test_score: int = 0

class CareerStageSchematemp(BaseModel):
    # 'title' should be Optional[str] because the DB might return None for some entries
    title: Optional[str] = Field(None, title="Title", description="The title of the career stage")

    # The other fields can have default values if they might be missing
    duration: Optional[str] = "2-3 months"
    status: Optional[str] = "upcoming"
    
    # 'skills' and 'mock_test_topics' are lists of strings
    skills: List[str] = []
    # mock_test_topics: List[str] = []
    
    # # This is the key fix: 'concepts' must be a List[str] to match the data
    # concepts: List[str] = []
    
    # description: Optional[str] = None
    # test_score: int = 0
    concepts :str
from typing import Optional

class CareerStageSchematemptemp(BaseModel):
    title: str
    type: Optional[str] = None
    difficulty: Optional[str] = None
    duration: str
    deadline: Optional[str] = None
    status: str
    progress: Optional[int] = 0
    description: Optional[str] = None

class CareerRequest(BaseModel):
    domain: str

class CareerPlanResponse(BaseModel):
    domain: str
    stages: List[CareerStageSchema]
    
class CareerPlanResponseSample(BaseModel):
    domain: str
    stages: List[CareerStageSchematemp]
class CareerPlanResponseSampleSample(BaseModel):
    stages: List[CareerStageSchematemptemp]