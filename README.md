---------------------------------------------
아나콘다 설치

[환경변수 설정]
win + R
sysdm.cpl ,3
---

---

# 내비서 생성

git init
git add .
git remote add origin https://github.com/hkkim220602/my-secretary.git
git branch -M main
git push -u origin main
git remote -v

---

---

[backend]

# Conda 버전 확인

conda --version

# Conda 가상환경 목록 확인

conda env list

# Python 버전 확인

python --version

# Python 설치 경로 확인

which python

# pip 버전 확인

python -m pip --version

# Git 버전 확인

## git --version

# 가상 환경 설치

python -m venv venv

# backend 내부에 .bashrc 생성

cd /d/dev/my-secretary/backend
touch .bashrc
code .bashrc

# 가상 환경 실행

source .bashrc

activate

# 백엔드서버 실행

python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

# 프론트엔드 서버 실행

npm run dev

# 261203 명령어 정리

cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
source venv/Scripts/activate

python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

cd frontend
npm ci
npm run dev
