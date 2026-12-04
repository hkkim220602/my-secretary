# 운영체제 환경 변수 조회
import os

# 정규표현식을 이용한 문자열 검색 및 패턴 분석
import re

# 파일 및 디렉토리 경로 관리
from pathlib import Path

# HTTP 비동기 클라이언트
import httpx

# .env 파일 환경 변수 로딩
from dotenv import load_dotenv

# FastAPI 웹 API 프레임워크 및 예외 처리
from fastapi import FastAPI, HTTPException

# CORS 통신 설정
from fastapi.middleware.cors import CORSMiddleware

# 요청 데이터 모델 및 유효성 검증
from pydantic import BaseModel

# 날짜 및 시간 관리
from datetime import datetime, timezone, timedelta

# 환경 변수 로딩 (.env)
load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip() or os.getenv("SUPABASE_SECRET_KEY", "").strip()

# FastAPI 애플리케이션 생성
app = FastAPI()


# CORS 미들웨어 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


# 프로젝트 최상위 경로
BASE_DIR = Path(__file__).resolve().parent.parent

# Markdown 데이터 경로
DOCS_DIR = BASE_DIR / "docs" / "RFP"


# ========================================
# Markdown 데이터 로딩
# ========================================


def load_markdown(filename: str) -> dict:
    file_path = DOCS_DIR / filename
    content = file_path.read_text(encoding="utf-8")

    result = {}
    header_found = False

    for line in content.splitlines():
        line = line.strip()

        # Markdown 테이블이 아닌 경우 제외
        if not line.startswith("|"):
            header_found = False
            continue

        # 테이블 열 분리
        columns = [column.strip() for column in line.strip("|").split("|")]

        # 2열 테이블만 처리
        if len(columns) != 2:
            continue

        key, value = columns

        # 테이블 구분선 제외
        if all(re.fullmatch(r":?-+:?", column) for column in columns):
            continue

        # 첫 번째 행은 테이블 헤더로 처리
        if not header_found:
            header_found = True
            continue

        # 빈 데이터 제외
        if not key or not value:
            continue

        # 숫자 데이터 변환
        if value.isdecimal():
            value = int(value)

        # 딕셔너리 저장
        result[key] = value

    if not result:
        raise ValueError(f"검색 데이터가 없습니다: {file_path}")

    return result


# ========================================
# 지식 데이터 연결
# ========================================

CAPITALS = load_markdown("capitals.md")
PLANETS = load_markdown("planets.md")
CURRENCIES = load_markdown("currencies.md")

# Markdown 데이터 로딩 확인
# print("CAPITALS:", CAPITALS)
# print("PLANETS:", PLANETS)
# print("CURRENCIES:", CURRENCIES)
# ========================================
# 정규표현식 자동 생성
# ========================================


def create_pattern(data: dict) -> str:
    keys = sorted(data.keys(), key=len, reverse=True)

    return "|".join(map(re.escape, keys))


# 국가명 검색 패턴
COUNTRY_PATTERN = re.compile(create_pattern({**CAPITALS, **CURRENCIES}))

# 행성명 검색 패턴
PLANET_PATTERN = re.compile(create_pattern(PLANETS))


# ========================================
# 질문 의도 검색 패턴
# ========================================

# 수도 관련 키워드
CAPITAL_INTENT = re.compile(
    r"수도|capital",
    re.IGNORECASE,
)

# 통화 관련 키워드
CURRENCY_INTENT = re.compile(
    r"통화|화폐|돈|currency",
    re.IGNORECASE,
)

# 행성 순서 관련 키워드
PLANET_INTENT = re.compile(
    r"순서|몇\s*번째|번째|위치",
    re.IGNORECASE,
)


# ========================================
# 질문 문자열 정규화
# ========================================


def normalize_question(question: str) -> str:

    # 앞뒤 공백 제거
    question = question.strip()

    # 불필요한 문장부호 제거
    question = re.sub(r"[?!.,]+", " ", question)

    # 연속된 공백을 하나로 변경
    question = re.sub(r"\s+", " ", question)

    return question.strip()


# ========================================
# 요청 데이터 모델
# ========================================


class Question(BaseModel):
    question: str


class LoginRequest(BaseModel):
    email: str
    password: str


# ========================================
# Supabase 로그인 인증 API
# ========================================


@app.post("/login")
async def login(data: LoginRequest):
    email = data.email.strip()
    password = data.password

    if not email or not password:
        raise HTTPException(
            status_code=400,
            detail="이메일과 비밀번호를 모두 입력해 주세요.",
        )

    # 프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
    kst = timezone(timedelta(hours=9))
    login_time = datetime.now(kst).strftime("%Y-%m-%d %H:%M:%S")
    print(f"[LOGIN] 이메일: {email} | 진입시간: {login_time} (KST)")

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Supabase 환경 변수가 설정되지 않았습니다.",
        )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
                headers={
                    "apikey": SUPABASE_KEY,
                    "Content-Type": "application/json",
                },
                json={"email": email, "password": password},
            )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Supabase 인증 서버에 연결할 수 없습니다.",
        )

    if response.status_code != 200:
        try:
            error_data = response.json()
        except ValueError:
            error_data = {}

        error_code = error_data.get("error_code") or error_data.get("error")

        if error_code == "email_not_confirmed":
            detail = "이메일 인증이 완료되지 않았습니다."
        elif error_code == "user_banned":
            detail = "사용이 제한된 계정입니다."
        elif response.status_code in (400, 401, 403, 422):
            detail = "이메일 또는 비밀번호가 올바르지 않거나 승인되지 않는 계정입니다."
        else:
            detail = "Supabase 인증 요청이 거부되었습니다."

        raise HTTPException(status_code=401, detail=detail)

    try:
        payload = response.json()
    except ValueError:
        raise HTTPException(
            status_code=502,
            detail="Supabase 응답 형식이 올바르지 않습니다.",
        )

    access_token = payload.get("access_token")
    user = payload.get("user") if isinstance(payload.get("user"), dict) else None
    user_email = user.get("email") if user else None

    if not access_token or not user_email or user_email.lower() != email.lower():
        raise HTTPException(
            status_code=401,
            detail="Supabase 로그인 승인 확인에 실패했습니다.",
        )

    return {
        "email": user_email,
        "access_token": access_token,
    }


# ========================================
# 챗봇 API
# ========================================


@app.post("/chat")
def chat(data: Question):

    # 질문 문자열 정규화
    question = normalize_question(data.question)

    # 국가 및 행성 검색
    country_match = COUNTRY_PATTERN.search(question)
    planet_match = PLANET_PATTERN.search(question)

    # 질문 의도 검색
    capital_intent = CAPITAL_INTENT.search(question)
    currency_intent = CURRENCY_INTENT.search(question)
    planet_intent = PLANET_INTENT.search(question)

    # 검색 결과 디버깅
    # print("질문:", question)
    # print("국가 검색:", country_match)
    # print("행성 검색:", planet_match)
    # print("수도 의도:", capital_intent)
    # print("통화 의도:", currency_intent)
    # print("행성 의도:", planet_intent)

    # 국가 정보 검색
    if country_match:

        country = country_match.group(0)

        capital = CAPITALS.get(country, "정보 없음")
        currency = CURRENCIES.get(country, "정보 없음")

        # 수도와 통화를 동시에 질문
        if capital_intent and currency_intent:
            return {"answer": (f"{country}의 수도는 {capital}, " f"통화는 {currency}입니다.")}

        # 수도 질문
        if capital_intent:
            return {"answer": f"{capital}입니다."}

        # 통화 질문
        if currency_intent:
            return {"answer": f"{currency}입니다."}

        # 국가 이름만 검색
        if question in (country, country + "은", country + "는"):
            return {"answer": (f"{country}의 수도는 {capital}, " f"통화는 {currency}입니다.")}

    # 행성 정보 검색
    if planet_match:

        planet = planet_match.group(0)

        # 한글 받침 여부에 따라 조사 자동 결정
        particle = "은" if (ord(planet[-1]) - ord("가")) % 28 else "는"

        # 행성 이름 또는 순서 질문
        if planet_intent or question in (
            planet,
            planet + particle,
        ):
            return {"answer": (f"{planet}{particle} " f"{PLANETS[planet]}번째 행성입니다.")}

    # 검색 결과 없음
    return {"answer": "해당 정보가 없습니다."}


# 백엔드 서버 상태 확인
@app.get("/health")
def health_check():
    return {"status": "success", "message": "백엔드 서버가 정상적으로 연결되었습니다."}
