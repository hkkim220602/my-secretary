# My Secretary 개발 환경 실행 규칙

## 기본 환경

- OS: Windows
- Shell: PowerShell
- Project: D:\dev\my-secretary
- Backend: Python, FastAPI, Conda
- Frontend: React, TypeScript, Vite, PostCSS
- Package Manager: npm

## 2026-12-03 개발 서버 실행 명령어

사용자가 프로젝트 실행 또는 개발 서버 실행을 요청하면 다음 절차를 수행한다.

### 1. Backend 실행

```powershell
cd D:\dev\my-secretary\backend

& "$(conda info --base)\shell\condabin\conda-hook.ps1"

conda activate venv
conda env list

python -m pip install -r requirements.txt

python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```

### 2. Frontend 실행

백엔드와 별도의 터미널에서 실행한다.

```powershell
cd D:\dev\my-secretary\frontend

npm ci
npm run dev
```

### 3. 서비스 접속 주소

- Frontend: http://127.0.0.1:5173
- Backend: http://127.0.0.1:8080
- Swagger API: http://127.0.0.1:8080/docs
- ReDoc API: http://127.0.0.1:8080/redoc

### 4. 자동 실행 규칙

- Backend와 Frontend는 각각 독립된 프로세스로 실행한다.
- 두 서버를 동시에 유지한다.
- 이미 서버가 실행 중이라면 중복 실행하지 않는다.
- 지정된 포트를 임의로 변경하지 않는다.
- 의존성이 설치되어 있고 변경 사항이 없다면 재설치를 생략한다.
- Conda 초기화는 최초 한 번만 수행한다.
- 실행 오류가 발생하면 원인을 분석하고 보고한다.
- 사용자 승인 없이 기존 소스 코드 및 환경 설정을 변경하지 않는다.
- 서버 실행 후 실제 접속 가능 여부를 확인한다.
- 모든 실행 결과는 한국어로 보고한다.
