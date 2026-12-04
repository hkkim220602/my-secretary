[Backend]
source venv/Scripts/activate

가상 환경이 없다면 실행
python -m venv venv

(실행)
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

가상환경 실행 해제
deactivate
