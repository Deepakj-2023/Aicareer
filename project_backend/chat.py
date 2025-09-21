# chat.py
from langchain_google_genai import ChatGoogleGenerativeAI

# Initialize Gemini LLM
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.5,
    api_key="AIzaSyA3glZjrY6Kbec-84qwFmFYq5qtMJNFW7Q",
)

# System prompt for the AI
SYSTEM_PROMPT = """
You are a helpful, friendly AI Career Tutor.
Answer each user's question conversationally, provide useful guidance,
and personalize responses. Do not repeat the same text for different questions.
"""

def get_prompt(history: list[str]) -> str:
    """
    Build the prompt from system prompt + conversation history
    """
    # Include only last 5 messages
    relevant_history = history[-5:]
    return SYSTEM_PROMPT + "\n" + "\n".join(relevant_history) + "\nAI:"

def chat_with_user(message: str, history: list[str]) -> str:
    """
    Generate a response for a user message
    """
    # Add user message to history
    history.append(f"User: {message}")

    # Build prompt
    prompt = get_prompt(history)

    # Get LLM response
    print(prompt)
    response = llm.invoke(prompt).content.strip()

    # Add AI response to history
    history.append(f"AI: {response}")

    print(response)
    return response
