import re

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)

# 국가별 수도
CAPITALS = {
    "한국": "서울",
    "대한민국": "서울",
    "미국": "워싱턴 D.C.",
    "일본": "도쿄",
    "중국": "베이징",
    "영국": "런던",
}

# 태양계 행성
PLANETS = {
    "수성": 1,
    "금성": 2,
    "지구": 3,
    "화성": 4,
    "목성": 5,
    "토성": 6,
    "천왕성": 7,
    "해왕성": 8,
}

# 국가별 통화
CURRENCIES = {
    "한국": "원",
    "대한민국": "원",
    "미국": "달러",
    "일본": "엔",
    "중국": "위안",
    "영국": "파운드",
}

# 수도 검색
CAPITAL_QUESTION = re.compile(r"(대한민국|한국|미국|일본|중국|영국)" r"(?:\s*의)?\s*수도")

# 행성 검색
PLANET_QUESTION = re.compile(r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)" r"(?:은|는)?")

# 통화 검색
CURRENCIES_QUESTION = re.compile(r"(대한민국|한국|미국|일본|중국|영국)" r"(?:\s*의)?\s*통화")

# 국가 이름 검색
COUNTRY_QUESTION = re.compile(r"(대한민국|한국|미국|일본|중국|영국)" r"(?:은|는)?")


class Question(BaseModel):
    question: str


@app.post("/chat")
def chat(data: Question):
    question = data.question.strip()

    # 수도 검색
    capital_match = CAPITAL_QUESTION.match(question)

    if capital_match:
        country = capital_match.group(1)

        return {"answer": f"{CAPITALS[country]}입니다."}

    # 행성 검색
    planet_match = PLANET_QUESTION.match(question)

    if planet_match:
        planet = planet_match.group(1)
        particle = "는" if planet == "지구" else "은"

        return {"answer": f"{planet}{particle} {PLANETS[planet]}번째 행성입니다."}

    # 통화 검색
    currencies_match = CURRENCIES_QUESTION.match(question)

    if currencies_match:
        country = currencies_match.group(1)

        return {"answer": f"{CURRENCIES[country]}입니다."}

    # 국가 종합 정보 검색
    country_match = COUNTRY_QUESTION.fullmatch(question)

    if country_match:
        country = country_match.group(1)
        capital = CAPITALS.get(country, "정보 없음")
        currency = CURRENCIES.get(country, "정보 없음")

        return {"answer": f"{country}의 수도는 {capital}, 통화는 {currency}입니다."}

    # 검색 결과 없음
    return {"answer": "해당 정보가 없습니다."}
