# 내비서 생성
git init
git add .
git remote add origin https://github.com/hkkim220602/my-secretary.git
git branch -M main
git push -u origin main
git remote -v

[backend]
(가상 환경 설치)
python -m venv venv

(가상 환경 실행)
source venv/Scripts/activate 

touch ~/.bashrc
code ~/.bashrc

[backend 내부에 .bashrc 생성]
cd /d/dev/my-secretary/backend
touch .bashrc
code .bashrc

[실행]
source .bashrc

activate