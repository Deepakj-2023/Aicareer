import os
import json
import re
from fastapi import FastAPI, Depends, Request
from pydantic import BaseModel
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from db import SessionLocal
from dynamic_models import create_dynamic_career_model
from schemas import CareerRequest, CareerPlanResponse, CareerStageSchema,CareerPlanResponseSample,CareerStageSchematemp,CareerPlanResponseSampleSample,CareerStageSchematemptemp
from chat import chat_with_user
from sqlalchemy import inspect, text
from practices import Practice
load_dotenv()

# Configure Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.5,
    api_key="AIzaSyA3glZjrY6Kbec-84qwFmFYq5qtMJNFW7Q",
)

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic schemas are for FastAPI's API documentation and validation.
# They are separate from your SQLAlchemy models.
class CareerRequest(BaseModel):
    domain: str

class TutorRequest(BaseModel):
    message: str

class TutorResponse(BaseModel):
    reply: str

@app.get("/")
async def root():
    return {
        "message": "Welcome to the AI Career Pathway Guidance API 🚀",
        "available_endpoints": {
            "career_pathway": "/career-pathway/"
        }
    }

# Store conversation histories per session
user_histories = {}

from datetime import datetime, timedelta
from sqlalchemy.orm import Session
def detect_type(stage):
    title = stage['title'].lower()
    description = stage.get('description', '').lower()

    if any(word in title or word in description for word in ["aptitude", "logical", "reasoning"]):
        return "aptitude"
    elif any(word in title or word in description for word in ["interview", "practice", "assessment"]):
        return "interview"
    elif any(word in title or word in description for word in ["subject", "math", "physics", "programming", "database"]):
        return "subject"
    else:
        return "interview"  # fallback

def create_practice_from_stage(stage: dict, db: Session,domain_name: str):
    """Generate a practice assignment from a career stage and store in DB"""
    # Set default deadline 7 days from now
    deadline = (datetime.utcnow() + timedelta(days=7)).strftime("%Y-%m-%d")
    
    db_practice = Practice(
        domain_name=domain_name,
        title=f"{stage['title']} Assignment",
        type=detect_type(stage),
        difficulty="Medium",
        duration="45 min",
        deadline=deadline,
        status="pending",
        progress=0,
        description=f"Practice for {', '.join(stage.get('mock_test_topics', []))} using concepts: {', '.join(stage.get('concepts', []))}",
        concepts=stage.get('concepts', []),
        mock_test_topics=stage.get('mock_test_topics', []),
        test_score=0
    )
    db.add(db_practice)
    db.commit()

@app.post("/tutor", response_model=TutorResponse)
async def tutor_chat(req: TutorRequest, request: Request):
    session_id = request.headers.get("X-Session-Token") or request.client.host
    if session_id not in user_histories:
        user_histories[session_id] = []
    reply = chat_with_user(req.message, user_histories[session_id])
    return TutorResponse(reply=reply)




from fastapi import FastAPI, Depends
@app.get("/career-tables")
def list_non_empty_career_tables(db: Session = Depends(get_db)):
    inspector = inspect(db.bind)
    tables = inspector.get_table_names()

    career_tables = []
    for table in tables:
        # ✅ filter: only tables ending with "career"
        if table.endswith("career"):
            count = db.execute(text(f"SELECT COUNT(*) FROM {table}")).scalar()
            if count > 0:
                career_tables.append(table)   # ✅ only name, no row_count

    return {"career_tables": career_tables}

async def call_llm_and_parse(domain: str):
    prompt = f"""
    You are a Career Guidance Agent.
    Generate a career pathway for the domain: {domain}.
    Break it into stages.
    For each stage:
    - Give the stage name
    - Provide a description of the stage
    - List skills required
    - List key concepts
    - List mock test topics
    - Provide a default test score (can be 0)

    Return the response in a structured format as a JSON array of stages.
    Your response MUST contain ONLY the JSON array, with no surrounding text or markdown.
    The keys in the JSON MUST be: "stage_name", "description", "skills_required", "key_concepts", "mock_test_topics", "default_test_score".
    """
    try:
        llm_response = llm.invoke(prompt)
        response_content = llm_response.content.strip()

        ##print(f"Raw LLM Response: {response_content}")
        json_match = re.search(r'```json\n(.*)\n```', response_content, re.DOTALL)
        if json_match:
            json_string = json_match.group(1).strip()
        else:
            json_string = response_content

        print(f"Cleaned JSON String to Parse: {json_string}")
        parsed_response = json.loads(json_string)

        if isinstance(parsed_response, list):
            return [
                {
                    "title": stage.get("stage_name"),   # normalized → used everywhere
                    "description": stage.get("description"),
                    "skills": stage.get("skills_required", []),
                    "concepts": stage.get("key_concepts", []),
                    "mock_test_topics": stage.get("mock_test_topics", []),
                    "test_score": stage.get("default_test_score", 0),
                }
                for stage in parsed_response
            ]
        else:
            raise ValueError("The parsed response is not a list.")

    except json.JSONDecodeError as e:
        print(f"JSON Parsing Error: {e}")
        print(f"Problematic string: {json_string[:200]}...")
        return []
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        return []


@app.post("/career-pathway/", response_model=CareerPlanResponse)
async def generate_career_pathway(req: CareerRequest, db: Session = Depends(get_db)):
    response = await call_llm_and_parse(req.domain)

    Model = create_dynamic_career_model(req.domain)

    for idx, stage in enumerate(response):
        # Convert list fields to JSON strings for DB storage
        skills_json = json.dumps(stage["skills"]) if stage["skills"] else "[]"
        concepts_json = json.dumps(stage["concepts"]) if stage["concepts"] else "[]"
        mock_test_topics_json = json.dumps(stage["mock_test_topics"]) if stage["mock_test_topics"] else "[]"

        db_stage = Model(
            title=stage["title"],   # ✅ correct key after normalization
   # ✅ fixed: use normalized key
            duration="2-3 months",
            status="upcoming",
            skills=skills_json,
            concepts=concepts_json,
            description=stage["description"],
            mock_test_topics=mock_test_topics_json,
            test_score=stage["test_score"]
        )
        db.add(db_stage)
        create_practice_from_stage(stage, db, domain_name=req.domain)
    db.commit()

    return {
        "domain": req.domain,
        "stages": response
    }
@app.get("/practices/", response_model=CareerPlanResponseSampleSample)
def get_practices(db: Session = Depends(get_db)):
    practices = db.query(Practice).all()  # no domain filter
    stages = []
    for p in practices:
        stages.append({
            #"domain_name": p.domain_name,  # new field
            "title": p.title,
            "type": p.type,
            "difficulty": p.difficulty,
            "duration": p.duration,
            "deadline": p.deadline,
            "status": p.status,
            "progress": p.progress,
            "description": p.description,
        })
    return {
        "stages": stages
    }



@app.get("/career-pathway/{domain}", response_model=CareerPlanResponseSample)
def get_career_pathway(domain: str, db: Session = Depends(get_db)):
    Model = create_dynamic_career_model(domain)
    stages = db.query(Model).all()

    parsed_stages = []
    for s in stages:
        parsed_stages.append({
            "title": s.title,
            "duration": s.duration,
            "status": s.status,
            "skills": json.loads(s.skills) if s.skills else [],
            ##"concepts": json.loads(s.concepts) if s.concepts else [],
            #"description": s.description,
            "concepts": s.description,
            ##"mock_test_topics": json.loads(s.mock_test_topics) if s.mock_test_topics else [],
            ##"test_score": s.test_score
        })

    return {
        "domain": domain,
        "stages": parsed_stages
    }



#### additional features 
from fastapi import HTTPException
from typing import List

class Question(BaseModel):
    question: str
    options: List[str]
    

class TestResponse(BaseModel):
    questions: List[Question]

import re

# @app.post("/generate-test/{practice_id}", response_model=TestResponse)
# async def generate_test(practice_id: int, db: Session = Depends(get_db)):
#     practice = db.query(Practice).filter(Practice.id == practice_id).first()
#     if not practice:
#         raise HTTPException(status_code=404, detail="Practice not found")

#     prompt = f"""
#     Generate 25 multiple-choice questions for {practice.type} test.
#     The domain is {practice.domain_name}, description: {practice.description}.
#     Use these concepts: {practice.concepts}.
#     Topics to cover: {practice.mock_test_topics}.
#     Each question should have 4 options.
#     Return ONLY JSON in this format:
#     [
#       {{
#         "question": "...",
#         "options": ["A", "B", "C", "D"],
#         "answer": "A"
#       }}
#     ]
#     """

#     llm_response = llm.invoke(prompt)
#     raw = llm_response.content.strip()
    
#     # ✅ extract only JSON using regex
#     json_match = re.search(r'\[.*\]', raw, re.DOTALL)
#     if not json_match:
#         raise HTTPException(status_code=500, detail=f"Invalid LLM response: {raw[:200]}")

#     try:
#         questions = json.loads(json_match.group(0))
#     except json.JSONDecodeError as e:
#         raise HTTPException(status_code=500, detail=f"JSON parsing failed: {str(e)}")

#     return {"questions": questions}

# class SubmitRequest(BaseModel):
#     answers: List[str]  # user answers

# @app.post("/submit-test/{practice_id}")
# async def submit_test(practice_id: int, req: SubmitRequest, db: Session = Depends(get_db)):
#     practice = db.query(Practice).filter(Practice.id == practice_id).first()
#     if not practice:
#         raise HTTPException(status_code=404, detail="Practice not found")

#     # Normally you'd fetch correct answers from stored questions in DB
#     # For now, assume frontend also sends correct answers (demo)
#     correct_answers = []  # TODO: store test questions in DB when generated
#     score = sum(1 for i, ans in enumerate(req.answers) if i < len(correct_answers) and ans == correct_answers[i])
#     percentage = (score / len(correct_answers)) * 100 if correct_answers else 0

#     practice.test_score = percentage
#     if percentage >= 60:
#         practice.status = "completed"
#     else:
#         practice.status = "in-progress"
#     db.commit()

#     return {"score": percentage, "status": practice.status}

from sqlalchemy import Column, Integer, String, JSON
from db import Base

from pydantic import BaseModel
from typing import List

class SubmitRequest(BaseModel):
    answers: List[str]  # user answers

from sqlalchemy import Text

class TempQuestion(Base):
    __tablename__ = "temp_questions"
    id = Column(Integer, primary_key=True, index=True)
    practice_id = Column(Integer, nullable=False)
    question_text = Column(String, nullable=False)
    options = Column(JSON, nullable=False)
    correct_answer = Column(Text, nullable=False)
@app.post("/generate-test/{practice_id}", response_model=TestResponse)
async def generate_test(practice_id: int, db: Session = Depends(get_db)):
    practice = db.query(Practice).filter(Practice.id == practice_id).first()
    if not practice:
        raise HTTPException(status_code=404, detail="Practice not found")
    

    existing = db.query(TempQuestion).filter(TempQuestion.practice_id == practice_id)
    if existing:
    # Return existing questions instead of regenerating
       db.query(TempQuestion).filter(TempQuestion.practice_id == practice_id).delete()
       db.commit()

# Otherwise generate new questions...

    prompt = f"""
    Generate 5 multiple-choice questions for {practice.type} test.
    The domain is {practice.domain_name}, description: {practice.description}.
    Use these concepts: {practice.concepts}.
    Topics to cover: {practice.mock_test_topics}.
    Each question should have 4 options.
    Return ONLY JSON in this format:
    [
      {{
        "question": "...",
        "options": ["A", "B", "C", "D"],
        "answer": "A"
      }}
    ]
    """

    llm_response = llm.invoke(prompt)
    raw = llm_response.content.strip()
    
    json_match = re.search(r'\[.*\]', raw, re.DOTALL)
    if not json_match:
        raise HTTPException(status_code=500, detail=f"Invalid LLM response: {raw[:200]}")

    try:
        questions = json.loads(json_match.group(0))
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"JSON parsing failed: {str(e)}")

    # ✅ Save to temp_questions table
    for q in questions:
        options = [opt.strip() for opt in q["options"]]
        answer_text = q["answer"].strip()
        print(answer_text)
        try:
            correct_index = options.index(answer_text)
            correct_letter = chr(65 + correct_index)  # 0->A, 1->B...
        except ValueError:
            correct_letter = "A"  # fallback


        temp_q = TempQuestion(
            practice_id=practice_id,
            question_text=q["question"],
            options=q["options"],
            correct_answer=answer_text
        )
        db.add(temp_q)

    db.commit()

    # Return questions to frontend without answers
    questions_for_frontend = [{"question": q["question"], "options": q["options"]} for q in questions]
    return {"questions": questions_for_frontend}
@app.post("/submit-test/{practice_id}")
async def submit_test(practice_id: int, req: SubmitRequest, db: Session = Depends(get_db)):
    practice = db.query(Practice).filter(Practice.id == practice_id).first()
    if not practice:
        raise HTTPException(status_code=404, detail="Practice not found")

    # ✅ Fetch correct answers from temp_questions
    temp_questions = db.query(TempQuestion).filter(TempQuestion.practice_id == practice_id).all()
    print(temp_questions)
    correct_answers = [q.correct_answer for q in temp_questions]
    print(correct_answers)
    print(req.answers)
    score = sum(
    1 for i, ans in enumerate(req.answers)
    if i < len(correct_answers) and ans.strip().upper() == correct_answers[i].strip().upper()
)

    percentage = (score / len(correct_answers)) * 100 if correct_answers else 0

    practice.test_score = percentage
    practice.status = "completed" if percentage >= 60 else "in-progress"
    db.commit()
    print(percentage)
    print(practice.status)

    # ✅ Delete temp questions after scoring
    db.query(TempQuestion).filter(TempQuestion.practice_id == practice_id).delete()
    db.commit()

    return {"score": percentage, "status": practice.status}

@app.get("/graph-data")
def get_graph_data(db: Session = Depends(get_db)):
    # Fetch interview scores
    interview_scores = db.query(Practice.test_score).filter(Practice.type == "interview").all()
    aptitude_scores = db.query(Practice.test_score).filter(Practice.type == "aptitude").all()

    # Convert from [(60,), (20,), ...] → [60, 20, ...]
    interview_scores = [score[0] for score in interview_scores]
    aptitude_scores = [score[0] for score in aptitude_scores]

    return {
        "aptitude": aptitude_scores,
        "interview": interview_scores
        
    }

@app.get("/career-progress")
def career_progress(db: Session = Depends(get_db)):
    """
    Returns progress per career domain dynamically using existing career-tables.
    """

    # 1️⃣ Fetch the career tables dynamically from your existing logic
    tables_res = db.execute(
        text("SELECT JSON_ARRAY('_aptitudebeg_career','aiengineer_career','aptitudemaster_career','bigdatascience_career','fintechai_career','mlengineering_career','nlpengineer_career','testingengineer_career')")
    ).scalar()

    # Convert JSON array string into Python list
    import json
    career_tables = json.loads(tables_res) if tables_res else []

    result = []

    for table in career_tables:
        domain = table.replace("_career", "").replace("_", " ").title()

        # total stages
        total_q = db.execute(text(f"SELECT COUNT(*) FROM `{table}`")).scalar() or 0

        # completed stages
        completed_q = db.execute(
            text(f"SELECT COUNT(*) FROM `{table}` WHERE status = :status"),
            {"status": "completed"}
        ).scalar() or 0

        total = int(total_q)
        completed = int(completed_q)
        percent = round((completed / total) * 100) if total > 0 else 0

        result.append({
            "domain": domain,
            "completed": completed,
            "total": total,
            "percent": percent
        })

    return {"progress": result}