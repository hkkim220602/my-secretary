# ========================================
# Python Virtual Environment
# ========================================

alias activate='source venv/Scripts/activate'

# ========================================
# FastAPI Server
# ========================================

alias dev='python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload'

# ========================================
# Python Package Management
# ========================================

alias install='python -m pip install -r requirements.txt'
alias freeze='python -m pip freeze > requirements.txt'