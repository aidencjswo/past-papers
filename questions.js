const QUESTIONS_DATA = [
  {
    "id": 1,
    "page": 6,
    "answer": 3,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 2,
    "page": 8,
    "answer": 1,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 3,
    "page": 10,
    "answer": 4,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 4,
    "page": 12,
    "answer": 2,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 5,
    "page": 14,
    "answer": 4,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 6,
    "page": 16,
    "answer": 3,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 7,
    "page": 18,
    "answer": 2,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 8,
    "page": 20,
    "answer": 2,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 9,
    "page": 22,
    "answer": 1,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 10,
    "page": 24,
    "answer": 4,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 11,
    "page": 26,
    "answer": 3,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 12,
    "page": 29,
    "answer": 3,
    "layout": "vertical",
    "chapter": "1. 컴퓨터보안 개요 & 목표"
  },
  {
    "id": 13,
    "page": 32,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 14,
    "page": 34,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 15,
    "page": 36,
    "answer": 1,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 16,
    "page": 39,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 17,
    "page": 41,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 18,
    "page": 43,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 19,
    "page": 46,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 20,
    "page": 48,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 21,
    "page": 50,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 22,
    "page": 54,
    "answer": 4,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 23,
    "page": 56,
    "answer": 4,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 24,
    "page": 58,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 25,
    "page": 60,
    "answer": 4,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 26,
    "page": 62,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 27,
    "page": 64,
    "answer": 2,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 28,
    "page": 66,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 29,
    "page": 75,
    "answer": 3,
    "layout": "vertical",
    "chapter": "2. 암호학 & 대칭키 암호"
  },
  {
    "id": 30,
    "page": 78,
    "answer": 4,
    "layout": "vertical",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 31,
    "page": 82,
    "answer": 2,
    "layout": "vertical",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 32,
    "page": 98,
    "answer": 2,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 33,
    "page": 100,
    "answer": 1,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 34,
    "page": 102,
    "answer": 2,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 35,
    "page": 104,
    "answer": 4,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 36,
    "page": 106,
    "answer": 3,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 37,
    "page": 108,
    "answer": 4,
    "layout": "grid",
    "chapter": "3. 공개키 암호 & 디지털 서명"
  },
  {
    "id": 38,
    "page": 111,
    "answer": 4,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 39,
    "page": 116,
    "answer": 2,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 40,
    "page": 118,
    "answer": 3,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 41,
    "page": 121,
    "answer": 3,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 42,
    "page": 124,
    "answer": 4,
    "layout": "2x2",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 43,
    "page": 127,
    "answer": 1,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 44,
    "page": 134,
    "answer": 3,
    "layout": "vertical",
    "chapter": "4. 사이버공격 & 악성코드"
  },
  {
    "id": 45,
    "page": 141,
    "answer": 4,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 46,
    "page": 148,
    "answer": 3,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 47,
    "page": 153,
    "answer": 1,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 48,
    "page": 155,
    "answer": 2,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 49,
    "page": 159,
    "answer": 1,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 50,
    "page": 162,
    "answer": 1,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 51,
    "page": 167,
    "answer": 1,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 52,
    "page": 171,
    "answer": 4,
    "layout": "2x2",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 53,
    "page": 174,
    "answer": 4,
    "layout": "2x2",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 54,
    "page": 178,
    "answer": 1,
    "layout": "vertical",
    "chapter": "5. 네트워크 보안 & 방화벽"
  },
  {
    "id": 55,
    "page": 182,
    "answer": 1,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 56,
    "page": 189,
    "answer": 1,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 57,
    "page": 192,
    "answer": 2,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 58,
    "page": 196,
    "answer": 2,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 59,
    "page": 200,
    "answer": 2,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 60,
    "page": 203,
    "answer": 1,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 61,
    "page": 208,
    "answer": 2,
    "layout": "vertical",
    "chapter": "6. 시스템 및 메일 보안"
  },
  {
    "id": 62,
    "page": 211,
    "answer": 3,
    "layout": "vertical",
    "chapter": "7. 디지털 포렌식 & 웹 보안"
  },
  {
    "id": 63,
    "page": 215,
    "answer": 3,
    "layout": "vertical",
    "chapter": "7. 디지털 포렌식 & 웹 보안"
  },
  {
    "id": 64,
    "page": 221,
    "answer": 3,
    "layout": "vertical",
    "chapter": "7. 디지털 포렌식 & 웹 보안"
  },
  {
    "id": 65,
    "page": 223,
    "answer": 3,
    "layout": "vertical",
    "chapter": "7. 디지털 포렌식 & 웹 보안"
  },
  {
    "id": 66,
    "page": 233,
    "answer": 4,
    "layout": "vertical",
    "chapter": "7. 디지털 포렌식 & 웹 보안"
  }
];
