# TODAYLUCK AI 통합 운세 플랫폼 구축 설계

**조사 기준일 2026년 12월 18일(KST) · 한국어 우선 · 상업화 가능성을 고려한 설계**

대상 서비스는 손금, 관상, 사주, 타로, MBTI, 해몽, 데일리 운세, 별자리, 띠별 운세, 토정비결, 궁합이다.

## 1. 최종 권고

웹사이트의 중심 자산은 운세에 특화된 거대한 모델 하나보다 **정확한 계산 엔진, 출처가 명확한 한국어 지식 데이터베이스, 사진 처리 모듈, 검증된 AI 해석기, 개인별 운세 기록**의 결합으로 구축한다. 전통 점술의 규칙과 상징은 문화·오락 콘텐츠로 표현하고 사용자가 자신의 상황을 돌아볼 수 있는 질문과 행동 제안으로 연결한다.

| 구성요소 | 1차 권고 | 선정 이유 |
|---|---|---|
| 사주·띠·토정 계산 | `manseryeok` + KASI 검증 + 자체 관법 규칙 | 한국 음력·윤달·절기와 명리 규칙을 재현 가능하게 유지 |
| 별자리·점성술 계산 | Astronomy Engine(MIT), 정밀 검증에 Skyfield/JPL | 브라우저 계산 가능, 상업화 시 라이선스 부담 감소 |
| 운세 지식 | 자체 정규화한 한국어 지식 베이스 + 출처별 권리 관리 | 운세 문장과 규칙을 지속적으로 교정하고 재사용 |
| 손금 사진 | MediaPipe Hand Landmarker + OpenCV + 전용 segmentation 모델 | 손바닥 정렬과 실제 선 검출을 각각 검증 가능 |
| 관상 사진 | 사진 촬영 품질 검사·얼굴 랜드마크 표시·전통 관상 도감 | 관찰 가능한 영역의 설명과 전통 문화 콘텐츠 제공 |
| MBTI·성향 | 사용자 자가 입력 16유형 + 선택형 IPIP 자기성향 검사 | 공식 MBTI 도구의 저작권 리스크와 비인가 성격 추론 감소 |
| AI 해석 | Qwen3.5-9B(4-bit), Gemma 4 E4B/12B 및 한국어 A.X 비교 평가; Qwen4도 상위 후보 | 로컬 실험부터 운영 규모 확장 가능, 적합성은 실제 한국어 평가로 결정 |
| 지식 검색 | PostgreSQL + pgvector, BGE-M3 또는 Qwen3-Embedding-0.6B | 구조화된 규칙 조회와 한국어 의미 검색 결합 |
| 공개 웹 | React/TypeScript 기반 모바일 우선 웹, 정적 공개 콘텐츠 + 별도 API | 공유 카드, SEO, 촬영 UX, 개인 데이터 통제, 비용 절약 |
| 로컬 개발 | SQLite/JSONL, 로컬 AI 또는 규칙 템플릿 | 외부 유료 API 없이 개발·검증 시작 가능 |

> 유효성 범위: 만세력이나 천체 위치의 계산 오차는 수치로 평가할 수 있다. 운세의 미래 사건 적중률, 손금이나 얼굴로 운명·성격을 예측하는 능력은 입증된 성능 지표로 사용하지 않는다. 점성술에 대한 대표적 맹검 연구도 이런 제품 표현을 신중히 설계해야 할 근거다. [Nature 연구](https://www.nature.com/articles/318419a0)

### 전체 구조

```mermaid
flowchart TD
    A[웹앱: 입력 / 촬영 / 카드 뽑기 / 기록] --> B[입력 정규화 및 동의]
    B --> C[결정론적 계산 엔진]
    B --> D[브라우저 사진 처리]
    B --> E[꿈·자가 설문 정보 추출]
    C --> F[구조화된 근거 JSON]
    D --> F
    E --> F
    G[검수한 지식 DB: 출처·규칙·의미·버전] --> H[도메인별 검색]
    F --> H
    H --> I[AI 해석기: 공통 출력 스키마]
    I --> J[내용·근거·안전 검증]
    J --> K[결과 / 오늘의 운세 / 궁합 / 종합 리포트]
    J --> L[재생성 또는 근거 기반 템플릿]
    K --> M[사용자가 선택한 기록 / 공유 카드]
```

LLM은 출생 시각을 받아 간지를 추측하는 식으로 직접 계산하지 않는다. 코드가 계산한 사실, 사용자의 자가 입력, 촬영에서 관찰된 요소, 등록된 지식 ID를 AI에 전달한다. 생성된 응답은 해당 사실과 대조해 저장한다. 각 엔진의 계산 버전·관법·데이터 버전은 결과에 함께 기록한다.

## 2. 11개 서비스의 구현 세부 설계

| 기능 | 사용자 입력 | 핵심 엔진·데이터 | 출력·운영 정책 |
|---|---|---|---|
| 사주 | 양력/음력, 윤달, 생년월일, 출생 시각·도시(선택), 시간 미상 여부 | 4주, 지장간, 십신, 오행, 대운·세운, 합충형파해, 관법별 규칙 | 원국표, 계산 기준, 전통 풀이, 분야별 해석 |
| 토정비결 | 생일, 조회 연도, 채택한 역법·나이 규칙 | 8×6×3 괘, 해당 연도 음력, 태세·월건·일진 수, 144개 괘별 자료 | 총운·월별 12개 운세, 괘 ID와 판본 |
| 타로 | 질문, 카드 수·배열법 | 78장, 정/역방향, 무복원 셔플, 배열법·상징 | 뽑힌 카드 및 위치별 해석, 전체 조언, 카드 재현 |
| 별자리 | 생년월일, 선택적으로 시간·도시 | 12개 열대 황도궁, 태양·달·행성 위치, 선택된 하우스 및 각도 | 태양궁, 선택형 출생 차트, 트랜싯, 일일 풀이 |
| 띠별 운세 | 생년월일 또는 띠, 경계 기준 | 12띠와 지지 및 날짜별 규칙 | 오늘·주간·연간 콘텐츠, 별도 입춘/음력설 구분 |
| 데일리 운세 | 오늘 날짜·시간대, 사용자 프로필·관심 영역 | 공용 날짜 데이터 + 개인 원국·띠·별자리 옵션 + 검수된 콘텐츠 | 하루 한 번 안정적인 결과, 날짜별 캘린더·기록, 선택형 맞춤 문장 |
| 궁합 | 두 사람이 직접 제공·허용한 출생정보·성향 | 각각의 차트, 관계 규칙, 서양 synastry, 자가 입력 성향 | 공통점·다른 상호작용 방식, 대화 주제, 함께 할 활동 |
| 해몽 | 꿈에 나온 사건·사물·감정·맥락 | 한국 민속 꿈 상징 사전, 별칭·의미 연결, 검색 및 추출 | 문화적 상징 풀이, 맥락별 복수 해석, 자기성찰 질문 |
| MBTI/성향 | 이미 아는 유형 또는 선택형 문항 응답 | 16유형을 사용자가 직접 입력, 공개 IPIP 자기보고 문항과 독립 채점 | 유형별 자기 이해·대화 조언, 별도 성향 척도 결과 |
| 손금 | 본인이 촬영한 손바닥, 좌우·사용 손 | 랜드마크+손바닥 ROI+선 분할+신뢰도+전통 상징표 | 인식한 선 표시·수동 수정, 전통 도감식 설명 |
| 관상 | 본인 사진(선택) 또는 도감에서 직접 선택 | 얼굴 랜드마크·촬영 보조, 전통 관상 용어·상징·역사 도감 | 관찰 가능한 영역 표시, 사용자가 고른 전통 해설, 사진 없이 이용 가능 |

### 2.1 사주·만세력

한국 사용자에게 가장 중요한 핵심 엔진이다. 중국 음력 기준의 라이브러리만 탑재하면 한국 윤달·한중 달력 차이와 역사 시각 처리에서 불일치가 생길 수 있다. 한국 천문연의 음양력과 공식 월력요항을 기준 자료로 두고, 사용한 모든 계산 기준을 버전으로 관리한다.

- `birth_civil`: 원래 입력한 지역 시각과 달력 유형, 사용자가 확인한 윤달 여부. `birth_instant`: UTC 변환 가능한 경우의 표준 시각.
- `calendar_source`: 한국 달력 자료의 버전, 변환 엔진, 24절기 시각 데이터와 정밀도.
- `calculation_policy`: 연주는 입춘 기준, 월주는 절입 기준을 기본으로 검토. 일 경계·야자시, 경도 보정·진태양시, 대운 순역·기산법은 채택 정책별 설정. 구현 전 국내 명리 전문가 검수로 기본값을 확정한다.
- `birth_time_unknown`: 시주 미확정 표시. 필요한 경우 가능한 시주 후보 및 공통되는 풀이만 제공한다.
- 초기 지원 범위는 1900~2100년, 한국 출생 우선. 실제 배포 범위는 공식 자료 및 교차 검증 범위와 일치시킨다. 해외 출생은 현지 IANA 시간대의 과거 오프셋·DST, 출생지 경도, 해당 음력 체계 구분을 검증한 후 제공한다.
- 십신·지장간·합충 등 재현 가능한 명리 규칙을 원국과 분리한다. 신강·신약, 조후, 격국, 용신은 관법별 해석 차이를 포함한 버전 규칙으로 관리하고 산출 근거를 보존한다.
- 달력 엔진 결과와 명리 해석을 따로 평가한다. 사용자가 기존 만세력과 비교했을 때 경계 일시·계산 정책을 확인할 수 있는 화면을 제공한다.

검증 자료는 [KASI 음양력](https://www.data.go.kr/data/15012679/openapi.do), [KASI 특일 정보](https://www.data.go.kr/data/15012690/openapi.do), [공식 월력요항](https://astro.kasi.re.kr/life/post/almanac), [2027 월력요항 공고](https://www.kasa.go.kr/bbs/BBSMSTR_000000000018/B000000003234Li6nD2.do)를 이용한다. 특일 API가 제공하는 절기 날짜와 실제 절입 시각이 필요한 경우의 역서·천문 계산값을 구분한다.

### 2.2 토정비결

국립민속박물관은 나이, 태세수, 생월의 음력 길이, 월건수 및 일진수를 조합해 세 자리 괘를 산출하는 전통 방식을 설명한다. 한국학중앙연구원 자료는 전체 144개 유형과 월별 12개월 풀이의 구조를 설명한다. [토정비결 민속 자료](https://folkency.nfm.go.kr/topic/detail/5167) · [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0059207)

구현할 테이블은 `tojeong_policies`, `tojeong_number_tables`, `tojeong_hexagrams`, `tojeong_month_entries`이다. 전통 방식과 판본마다 사용하는 수표, 나이 계산, 윤달·일자 처리, 나머지 0 처리 등을 대조해 판본별 정책으로 고정한다. 알려진 144개 ID의 완전성을 시험한 뒤 월별 한국어 풀이를 작성한다.

표준 방식의 구현 초안은 `positive_mod(n, d) = ((n - 1) mod d) + 1`로 1~d의 값을 반환하는 함수를 두고, 상괘는 해당 연도 나이와 태세수의 합을 8로, 중괘는 해당 연도의 생월 일수(29/30)와 월건수의 합을 6으로, 하괘는 생일수와 일진수의 합을 3으로 나눈다. 수표의 정확한 조회 키와 적용 연도는 채택한 판본과 대조한다. 최종 ID는 `100 × upper + 10 × middle + lower`이다. **[molpass/mcp-tojeong](https://github.com/molpass/mcp-tojeong)**은 MIT 코드와 144괘 데이터 구조·조견표 검증 테스트를 제공하므로 계산 및 테스트의 우선 후보이다. 2026년 8월에 기록한 대월 계산 오류의 수정 이력은 필수 회귀 사례다. 해석문은 개인 소장 현대 자료를 윤문한 것이라고 밝히므로 원문의 상업적 이용 권리를 추가 검증한다.

준비해야 할 데이터는 총운 144개 + 월별 1,728개, 합계 1,872개 항목이다. 계절·대인관계·활동 영역 및 조심할 주제 등을 별도 필드로 관리한다. 2027년 첫 서비스에 적합하다. 장서각의 [토정비결 고도서](https://jsg.aks.ac.kr/dir/view?catePath=%EC%9C%A0%ED%98%95%EB%B6%84%EB%A5%98&dataId=ARC_kh2_je_a_vsu_C9A%5E9A_000)와 [국립중앙도서관 디지털 원문](https://nl.go.kr/NL/contents/N10200000000.do)에서 원전과 이용 조건을 확인하고, 현대 역주 및 이미 제공되는 서비스의 해설문은 권리 확인 후에만 편입한다.

### 2.3 타로

78개 카드 마스터(메이저 22, 마이너 56), 정방향·역방향 156개 핵심 의미, 상황별 독자 해설과 12~20개 스프레드를 구축한다. 카드의 위치가 의미를 바꾸므로 `card_id`, `orientation`, `spread_id`, `position_id`를 별도 데이터로 둔다.

카드 추출은 Web Crypto 또는 서버 CSPRNG 기반 무복원 셔플을 사용한다. 세션별 카드 열기 순서, 역방향 설정, 타로 버전을 저장한다. 같은 세션에는 AI가 임의로 카드를 다시 뽑지 않는다. 새 질문 또는 사용자의 명시적 재추첨 시 새 세션을 생성한다.

고전 [와이트의 The Pictorial Key to the Tarot](https://en.wikisource.org/wiki/File:The_Pictorial_Key_to_the_Tarot.pdf), [Rider–Waite–Smith 1909 덱](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck), [tarostarot 78장 CC BY 4.0 데이터](https://huggingface.co/datasets/tarostarot/tarot-card-data)를 우선 검토한다. 카드 그림과 텍스트의 권리를 각각 확인한다. 장기적으로 독자 덱 또는 허락된 미술 작품을 적용할 수 있다.

### 2.4 별자리와 띠별 운세

서양 별자리 메뉴는 기본 방식으로 열대 황도궁(tropical zodiac)을 제시하고, 전통 방식과 사용한 하우스(예: Whole Sign)를 설정값으로 기록한다. 황도 경도의 30° 구간으로 태양궁을 산출하고, 경계 날짜에는 출생 시각과 위치를 요청한다. 천문 엔진이 위치 데이터를 계산하며, 출생 차트·트랜싯·시너스트리 판단 규칙은 별도 구현한다. 정밀 검증에 [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) 및 [Skyfield](https://rhodesmill.org/skyfield/planets)를 활용한다.

띠는 12개 동물과 지지 간 관계를 구조화하고, 일반 신년 기준의 음력설과 사주 기준의 입춘 차이를 표현할 수 있게 한다. 웹의 기본 띠 메뉴와 사주 결과에 적용한 기준을 화면에서 확인할 수 있게 한다. 한국의 띠와 민속의 근거는 [국립민속박물관 열두 띠 유래](https://folkency.nfm.go.kr/topic/detail/5586)와 [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0017225)를 활용한다.

### 2.5 데일리 운세: 재방문 핵심 기능

날짜별 공용 데이터는 하루 한 번 계산하고 배치로 생성한다. 표준 한국 시간, 사용자 지정 시간대, 일자 기준을 각각 저장한다. 12별자리+12띠 = 하루 24개, 365일이면 8,760개 공용 결과다. 추가로 10일간 그룹과 제한된 관심 영역을 조합한 템플릿을 검수한다.

개인 맞춤 결과는 원국의 일간·관계, 해당 날짜의 천체/간지, 사용자가 선택한 관심 영역과 과거 기록(동의한 경우)을 조합한다. 캐시 키에는 로컬 날짜, 서비스, 규칙 버전, 콘텐츠 버전, 개인정보에 적절한 사용자별 식별자를 포함한다. 동일한 날 새로고침하거나 기기를 바꿔도 같은 기록을 유지할 수 있게 한다. 공개 그룹용 결과는 공유 캐시에, 개인화 결과는 접근 통제된 캐시에 보관한다.

하루 결과 예시는 오늘의 키워드, 종합 테마, 연애·일·재정의 생활 습관, 오늘 할 행동 한 가지, 사용자가 직접 느낀 하루 기록으로 구성한다. 행운의 색이나 숫자는 문화 콘텐츠를 위한 일관된 규칙으로 제공하며 재정 의사결정 근거로 표현하지 않는다.

### 2.6 궁합

두 프로필을 각각 계산한 뒤 전통 명리 관계 규칙(오행, 지지·천간 관계), 서양 점성술 각도(선택), 사용자가 입력한 성향과 커뮤니케이션 선호를 별도 근거로 조회한다. 다른 사람의 개인정보는 상대가 초대 링크로 직접 입력하거나, 동의가 확인된 범위에서만 처리한다. 서로 다른 출생정보·관법의 조합을 한 개의 과학적 성공 확률로 표현하지 않는다.

유용한 결과 구조는 관계의 공통점, 서로 다른 의사소통 방식, 관심 영역, 실제 대화 질문, 공동 활동 제안이다. 우정·연인·가족 등 사용자가 고른 관계 유형에 맞춰 문장을 생성한다. 양쪽 입력 순서를 변경했을 때 공통 관계의 구조가 유지되도록 시험한다. 궁합의 점수를 표시할 경우 문화적 규칙의 지표임을 명시하며 결혼·이별 판단을 단정하지 않는다.

### 2.7 해몽

꿈 텍스트에서 `symbols`, `actions`, `emotions`, `setting`, `characters`, `themes`, `user_context`를 추출하고 검색한다. 예를 들어 같은 물 꿈이라도 맑은 물에서 편하게 노는 상황과 물에 빠져 불안한 상황은 다른 질문과 해석이 필요하다.

사전의 의미는 전통 한국 민속 상징, 고전 문헌에서 나타난 상징, 현대적 자기성찰 질문을 각자의 출처와 맥락으로 관리한다. 첫 목표는 300~600개 상징 및 별칭, 관련 행동 패턴, 문맥별 두세 개 해석이다. 개인 꿈 원문은 기본적으로 분석 이후 저장하지 않으며 기록 기능을 선택한 경우만 별도 보관한다.

한국 자료로 [꿈](https://encykorea.aks.ac.kr/Article/E0011278), [태몽](https://encykorea.aks.ac.kr/Article/E0058917)을 조사하고 고전 참고 자료는 [Freud 1913년 번역판](https://www.gutenberg.org/cache/epub/66048/pg66048-images.html), 허가된 퍼블릭 도메인 판본의 Artemidorus 등을 검토할 수 있다. 민속 해설을 독자적으로 집필하며, 태몽으로 임신 여부·태아 성별을 판정하거나 꿈 내용으로 질병을 진단하지 않는다.

### 2.8 MBTI·자가 성향

MBTI® 공식 검사는 상표와 문항·채점·리포트 저작권이 관리되는 도구다. 따라서 이미 알고 있는 16유형을 선택하는 입력 기능과 공개 자기보고 성향 검사 기능을 제공한다. 유형 관련 콘텐츠 표현은 공식 자료의 상표·저작권 사용 지침에 맞춰 확인한다. 공식 검사 도입은 별도 권리가 확보되었을 때만 검토한다. [MBTI 상표·허가 지침](https://www.myersbriggs.org/using-type-as-a-professional/mbti-permission-trademarks/) · [검사 라이선스 정책](https://www.themyersbriggs.com/en-US/Support/Copyright-and-Permissions)

IPIP(International Personality Item Pool)는 공개 도메인의 성격 문항과 척도를 제공한다. 한국어 번역 및 이해도 검수를 통해 Big Five형 50문항을 우선 도입한다. 5개 척도와 역채점·결측 문항 처리, 문항 버전을 구현하며 공식 MBTI 결과와 별도 성향 척도로 표시한다. [IPIP 공식 사이트](https://ipip.ori.org/)

온라인 커뮤니티 게시글로 MBTI를 예측하는 공개 학습 데이터도 존재하지만, 작성자의 자가선언 오류·게시글 권리·개인정보·편향 문제가 있어 상업판 학습 원본에서는 제외한다. [PersonalityCafe 기반 Kaggle 데이터](https://www.kaggle.com/datasnaek/mbti-type/kernels)

### 2.9 손금 컴퓨터 비전

손금은 대규모 언어모델로 사진을 한 번 보고 답하는 방식보다 검출 파이프라인이 유리하다. 전통적으로 사용하는 생명선·두뇌선·감정선·운명선 등은 이미지에서 실제로 검출한 곡선과 연결해 설명한다.

1. 본인 손바닥 촬영 가이드. 손바닥이 화면에 들어오는지, 조명, 흐림, 강한 그림자, 가림을 검사한다.
2. MediaPipe의 21개 관절점을 사용해 손 방향·좌우 손과 손바닥 ROI를 정규화한다. 손 관절점만으로 실제 손금 선을 얻을 수 없으므로 별도의 선 검출이 필요하다.
3. OpenCV로 밝기 정규화, 대비 개선(CLAHE), 손바닥 원근 보정. 후보 곡선을 추출하고 lightweight U-Net류 또는 인스턴스 분할 모델로 각 주요 선의 마스크를 예측한다.
4. 마스크를 중심 곡선·다점 polyline으로 변환하고 길이·분기·곡률 등 관찰 가능한 특징을 정규화한다. 불확실하거나 교차된 선에는 `unknown` 표시와 사용자의 직접 지정·수정을 지원한다.
5. 검출된 선에 맞는 전통적 문헌 항목을 검색해 AI가 설명한다. 생명선 길이로 수명을 예측하거나 의료 상태를 판정하지 않는다.

검출 연구 참고 프로젝트 [yeonsumia/palmistry](https://github.com/yeonsumia/palmistry)는 MediaPipe 기반 원근 보정, 주요 선 검출, 분류, 길이 측정 방식을 공개한다. 코드·이미지·가중치 이용 권한과 최신 환경 호환성을 추가 확인한 후 일부 알고리즘을 참고한다.

학습 및 평가에는 동의 받은 촬영 데이터 1,000~3,000장을 초기 목표로 제안한다. 같은 사람의 사진이 train/validation/test에 섞이지 않도록 사람 기준 분할을 한다. 기기, 손 크기, 조명, 피부색, 손금이 흐릿한 경우를 포함한다. 독립 평가용 200~300장은 따로 확보하고 해당 사진 훈련 사용을 막는다. 단순 합성 곡선 이미지는 보조 증강으로만 사용한다. 표본 수는 목표값이며 데이터 수집과 보상 비용은 별도 승인 사항이다.

### 2.10 관상

얼굴 랜드마크를 사용해 촬영 방향, 얼굴 영역, 얼굴 윤곽과 눈·코·입 주변의 위치를 표시하는 기술은 구현할 수 있다. 사용자에게 관련 전통 관상 도감과 역사적 해석을 탐색할 수 있게 한다. 얼굴만으로 실제 성격, 신뢰성, 경제력, 범죄성, 능력, 민감한 속성, 미래의 건강 또는 결혼 성공을 산출하는 기능은 배제한다.

MediaPipe Face Landmarker는 478개 얼굴 랜드마크를 지원한다. 간단한 모델은 브라우저에서 처리하고 사진 없이도 도감에서 관심 부위를 고를 수 있게 한다. 모델 카드와 코드의 라이선스와 실제 배포할 `.task` 아티팩트의 이용 조건을 모두 확인한다. [Google Face Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker) · [FaceMesh 모델 카드](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Face%20Mesh%20V2.pdf) · [아티팩트 라이선스 관련 이슈](https://github.com/google-ai-edge/mediapipe/issues/6355)

전통 관상 용어·문헌 목록은 [한국학중앙연구원 관상 항목](https://encykorea.aks.ac.kr/Article/E0004873)을 기준으로 조사한다. 마의상법·달마상법·신상전편 등 분야의 고전 판본과 독자적인 한국어 설명을 연결한다. 사람의 얼굴에 대한 규칙은 사용자 스스로 읽어보는 문화 자료의 선택 항목으로 구성할 수 있다.

### 2.11 통합 리포트의 상호운용성

홈에서는 계정을 만들기 전 오늘의 운세, 타로, 띠와 별자리 등을 사용할 수 있게 하고 선택형 프로필 저장을 제공한다. 생년월일 한 번 입력으로 사주, 띠, 별자리, 토정비결과 데일리 운세를 연결한다. 타로 세션·꿈 기록·자가 성향은 필요한 경우 사용자가 직접 리포트에 추가한다.

통합 AI에는 전체 원문을 그대로 연결하는 대신 도메인 결과의 요약·근거 ID·사용자 지정 관심사를 제공한다. 전통 명리와 서양 점성술에서 서로 다른 풀이가 나오면 각각의 관점을 살리고 공통적인 자기성찰 질문으로 연결한다. 도메인별 사실을 검증하고 서로 다른 관점의 단위나 수치가 불필요하게 섞이지 않도록 설계한다.

## 3. 공개 코드 및 계산 데이터 후보

아래는 2026년 12월 18일 조사에서 발견한 후보의 문서 기준 비교다. 실제 코드 실행·전수 검증·라이선스 법률 검토 이후 버전을 확정한다.

| 후보 | 문서에 표시된 라이선스·내용 | 결정 |
|---|---|---|
| [KASI 한국 음양력 API](https://www.data.go.kr/data/15012679/openapi.do) | 공공데이터, 제공 비용 무료, 개발계정 신청 가능 트래픽 10,000, 이용허락 제한 없음 표시 | **기준 데이터**. 로컬에 검증된 날짜 데이터 고정. 호출 조건 변경 확인 |
| [한국천문연구원 특일 API](https://www.data.go.kr/data/15012690/openapi.do) | 특일·절기 날짜 등 | **기준 데이터**. 정확한 절입 시각은 역서와 교차 |
| [yhj1024/manseryeok](https://github.com/yhj1024/manseryeok) | MIT, TS, KASI 기반 음양력, 문서상 1391~2100년, 입춘 보정, 십신·대운·공망 | **1순위 구현 후보**. 자체 검증 후 고정 버전 사용 |
| [qbong1010/ssod-saju-engine](https://github.com/qbong1010/ssod-saju-engine) | Apache-2.0, Python, 십성·오행·대운/세운·궁합. 절입 계산 분 단위 오차 가능성 명시 | **교차 검증·규칙 비교** |
| [usingsky/korean_lunar_calendar_js](https://github.com/usingsky/korean_lunar_calendar_js) / [Python판](https://github.com/usingsky/korean_lunar_calendar_py) | MIT, 한국 역법 기준 양력·음력 변환. JS 양력 지원 1000-02-13~2050-12-31 | **변환 교차 시험**. 2051년 이후 범위 확인 필요 |
| [6tail/lunar-python](https://github.com/6tail/lunar-python) | MIT, 중국 달력·간지·八字·십신 등 풍부 | 중국 명리 규칙 비교 및 다국가 확장 후보 |
| [SihyeonJeon/legend-saju](https://github.com/SihyeonJeon/legend-saju) | Apache-2.0 코드, 관법별 계산·문헌 근거와 MCP. 데이터 권리 별도 | **명리 규칙·추적성 참고** |
| [JaeSang1998/oh-my-saju](https://github.com/JaeSang1998/oh-my-saju) | 한국 사주 엔진 및 에이전트 연동 | 비교 후보, 라이선스·릴리스 검토 |
| [fortune-org/fortune-platform](https://github.com/fortune-org/fortune-platform) | MIT 표시, 사주·타로·점성술 결합 제품 구조 | 제품 구조와 경계 테스트 참고 |
| [nanamix/korean-fortune-system](https://github.com/nanamix/korean-fortune-system) | Apache-2.0, Java 기반 사주·토정비결 144괘·별자리 API, 결정론적 사실 패킷 및 AI 연동 | 토정 계산 자료의 스키마와 도메인 공통 API 참고, 원천 데이터 권리 확인 |
| [molpass/mcp-tojeong](https://github.com/molpass/mcp-tojeong) | MIT, 생년월일 기반 괘 계산, 144괘 JSON·조견표 및 회귀 테스트, 외부 API 없이 구조화 결과 반환 | **토정 계산 1차 우선 후보**. 해석문 원천은 개인 소장 1998년 자료이므로 권리 확인 전 상업 서비스 사용 보류 |
| [Seokwoooo/saju-lab](https://github.com/Seokwoooo/saju-lab) | 브라우저 계산 후 만세력/AI 결과, 공유 카드, 입력의 최소화 | 익명 사용자 및 공유 카드 구현 참고 |
| [cosinekitty/astronomy](https://github.com/cosinekitty/astronomy) | MIT, 여러 언어 지원, 행성·태양·달·천문 현상, 기준 데이터 대비 테스트 | **별자리 1순위 기반** |
| [Skyfield](https://github.com/skyfielders/python-skyfield) | Python, JPL 데이터 지원 | 천체 위치 정밀 기준 및 교차 검증용. 데이터 파일별 이용 조건 확인 |
| [Kerykeion](https://github.com/g-battaglia/kerykeion) | 차트·점성술·예측 기능, 이중 라이선스 관련 조건 | 기능 참고. 채택 버전의 라이선스나 별도 상업 계약 검토 |
| [Swiss Ephemeris](https://www.astro.com/swisseph/swephinfo_e.htm) | AGPL 또는 전문 상업 라이선스 | 폐쇄 상업 서비스의 기본 엔진은 MIT 대안으로 설계 |
| [libephemeris](https://github.com/g-battaglia/libephemeris) | AGPL-3.0 표시, JPL 기반 독립 엔진 | 정확도 비교 및 라이선스 검토 후보 |
| [metabismuth/tarot-json](https://github.com/metabismuth/tarot-json) | MIT 코드/데이터셋 표시, RWS 이미지. 프로젝트의 지역별 이미지 권리 설명은 최신 파일 기준 추가 검증 | 78개 데이터 구조 참고 |
| [yeonsumia/palmistry](https://github.com/yeonsumia/palmistry) | 주요 손금 선 검출 연구 프로젝트 | 알고리즘·학습 방식 참고, 가중치·데이터 권리 확인 |
| [MediaPipe](https://github.com/google-ai-edge/mediapipe) / [Hand Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Web) | 코드 Apache-2.0, 손 21개 랜드마크 | 손·얼굴 촬영 모듈 후보. 모델 배포 조건 별도 확인 |
| [OpenCV](https://github.com/opencv/opencv) | Apache-2.0인 해당 버전 사용 | 이미지 처리와 선 검출 보조 |

천문·역법 수집 시 수집 원문, API 응답 표준 샘플, 파서, 데이터 생성일, 공식 기준 시각, SHA-256을 보존한다. 라이브러리는 release tag/commit 및 의존성 lockfile을 고정한다. 수정된 오픈소스와 외부 데이터의 출처 고지 의무를 잊지 않는다.

## 4. Hugging Face 데이터셋·모델 조사

상업 출시를 가정할 때 데이터셋 카드의 라이선스와 원천 데이터의 라이선스를 교차 확인해야 한다. 게시자가 표시한 라이선스로 원본 저작권, 개인의 동의, 사용 목적 제한이 자동 해결되는 것은 아니다. 수량은 조사 당시 카드·뷰어의 표시를 기준으로 하며 실제 다운로드해 행을 검사한 수치는 아니다.

### 4.1 도메인별 데이터 인벤토리

| 데이터셋 또는 원천 | 조사 결과 | 채택 판단 |
|---|---|---|
| [rayraykim/Nemotron-Personas-Korea-Saju](https://huggingface.co/datasets/rayraykim/Nemotron-Personas-Korea-Saju) | 카드상 v7 **100만 행**, CC BY 4.0, NVIDIA 한국 페르소나에 합성 출생정보·사주 계산·LLM 서사 추가 | **가장 유력한 한국어 합성 서사 후보**. 카드의 사용 목적·결정론적 의사결정 제한 준수. 원국 재계산, 한국어 샘플과 원본 필드 검사 후 일부만 채택 |
| [nvidia/Nemotron-Personas-Korea](https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea) | 한국어 합성 페르소나, 파생 데이터의 원본 | 한국어 문체·인물 상황 다양성 테스트의 보조 후보 |
| [tellang/yeji-fortune-telling-ko-v9](https://huggingface.co/datasets/tellang/yeji-fortune-telling-ko-v9) | 한국어 사주·타로·서양 점성술·화투, 뷰어 약 31.6K 행, **CC BY-NC 4.0** | **상업판 학습·RAG 보류**. 비상업 연구 범위를 검토한 후 별도 활용 |
| [tellang/yeji-4b-instruct-v9](https://huggingface.co/tellang/yeji-4b-instruct-v9) | Qwen3-4B 기반의 한국어 운세 도메인 모델, 카드에 Apache-2.0 표시, 학습셋은 상기 NC | **운영 모델 보류**. 원 학습 데이터 및 모델 권한을 확인 전 서비스 탑재 금지 |
| [greentea0413/saju-tarot-ai](https://huggingface.co/greentea0413/saju-tarot-ai) | Qwen2.5-1.5B 기반 QLoRA/ONNX, 한국어 사주·타로 브라우저 추론 | 경량 구조 참고. 데이터 출처·권리·품질 확인 필요 |
| [maremo2/saju-calendar-data](https://huggingface.co/datasets/maremo2/saju-calendar-data) | CC BY 4.0, 일간지 뷰어 약 73.4K 행, 1900~2100년 | **교차 검증 후보**. 공식 KASI 및 독립 엔진 대조 후 확정 |
| [jaeminyx-stoa/korean-saju-element-distribution](https://huggingface.co/datasets/jaeminyx-stoa/korean-saju-element-distribution) | 한국 사주 오행 분포 자료 | 분포 검사 참고, 권리 및 계산 규칙 확인 |
| [shunshi-ai/east-asian-celebrity-bazi](https://huggingface.co/datasets/shunshi-ai/east-asian-celebrity-bazi) | 동아시아 유명인 약 2,284명 3주 계산 데이터 | 개인 데이터 출처 및 권리 확인 필요. 기본 학습·능력/운명 검증 데이터에는 사용하지 않음 |
| [tarostarot/tarot-card-data](https://huggingface.co/datasets/tarostarot/tarot-card-data) | 78행, CC BY 4.0, 2026-11-20 v1.0.2, 상징·정·역 의미 및 이미지 레퍼런스 | **카드 마스터 시작점**. 출처 표기, 이미지 권리 확인, 독자 한국어 해설 추가 |
| [Dendory/tarot](https://huggingface.co/datasets/Dendory/tarot) | HF 카드 MIT, 타로 해석 자료 | 샘플 구조 참고, 생성·원천 권리 확인 전 학습 보류 |
| [jakeveo05/divination-combined](https://huggingface.co/datasets/jakeveo05/divination-combined) | 41,034행이라고 설명, 서양 운세·타로·BaZi 등 여러 원천 합본 | 원천별 권리와 품질이 혼합되어 있어 자동 채택 보류 |
| [jakeveo05/tcm-divination-training](https://huggingface.co/datasets/jakeveo05/tcm-divination-training) | TCM·점술 합본, 약 162K 버전 소개 | 불필요한 의료/점술 혼합 및 문서 원천권리 확인 필요. 출시 데이터 제외 |
| [chloeliu/horoscope-chat](https://huggingface.co/datasets/chloeliu/horoscope-chat) | 영어 일일 별자리 대화형 데이터 | 원문 출처 재사용 권리 확인 전 학습 보류 |
| [samvlad/dream-decoder-dataset](https://huggingface.co/datasets/samvlad/dream-decoder-dataset) | MIT, 합성 꿈 1,200건, 감정·상징·맥락 필드 | 초기 추출 구조 참고 및 가능한 검증 후보. 문화적 한국어 해석은 자체 확보 |
| [DReAMy-lib/DreamBank-dreams-en](https://huggingface.co/datasets/DReAMy-lib/DreamBank-dreams-en) 등 DreamBank 파생 데이터 | 파생 카드 Apache-2.0 등 표기, 실제 사람의 꿈 기록 | **상업판 제외**. [DreamBank 원 사이트](https://dreambank.net/)가 상업적 이용을 금지 |
| [mujo-labs/sandman-dreambank-v2](https://huggingface.co/datasets/mujo-labs/sandman-dreambank-v2) | 약 5.2K 꿈, LLM 생성 주석, 원천 DreamBank, 라이선스 unknown | 위와 같은 이유로 상업판 제외 |
| [Roboflow CV2Project palmistry](https://universe.roboflow.com/cv2project-uu3kn/palmistry-zbcbn) | 297장, CC BY 4.0 표시, 인스턴스 segmentation | 학습 이미지 동의·출처 확인 후 평가 후보 |
| [Roboflow Leo Ueno palm-reading](https://universe.roboflow.com/leo-ueno/palm-reading-b3tep) | 약 502장 이미지 데이터 소개 | 검출 구조 참고, 권리·원천 확보 전 학습 보류 |
| [IIT Delhi Touchless Palmprint](https://www4.comp.polyu.edu.hk/~csajaykr/IITD/Database_Palm_files/Database_Palm.htm) · [CASIA NIST 목록](https://tsapps.nist.gov/BDbC/Search/Details/225) | 생체인식 연구용 손바닥 영상 데이터, 신청 및 개별 이용 조건 | 손금의 종류별 주석이 부족하고 생체정보 이용 목적이 달라 기본 학습에서 제외 |
| [IPIP](https://ipip.ori.org/) | Public domain 성격 문항 및 척도 | 채점 규칙 확인·독자 한국어 번역 검수 후 사용 |
| [AI-Hub 감성 대화 말뭉치](https://aihub.or.kr/aihubdata/data/view.do?aihubDataSe=data&currMenu=115&dataSetSn=86&topMenu=) | 한국어 감성 대화, 일반인 대상 수집·27만 문장 소개 | 감정 추출·문체 평가 후보. 해당 데이터의 민감정보·허용 목적 및 신청 조건 확인 후 적합한 비식별 항목만 사용 |
| [AI-Hub 대규모 한국어 특화 데이터 패키지](https://aihub.or.kr/aihubdata/data/view.do?aihubDataSe=dataPckage&currMenu=511&dataPckageSn=1&topMenu=100) | 공유저작물·고전문학, 멀티턴 대화 및 문장 품질 평가 데이터 소개 | 한국어 품질 평가 및 독자적 콘텐츠 개발을 위한 보조 후보. 항목별 이용 조건 확인 |
| [Kaggle Tarot Deck](https://www.kaggle.com/lsind18/tarot-json/metadata) | RWS 78장, 카드 의미·질문·스캔, MIT 표시 | GitHub 원천과 중복 가능한 후보. 출처·이미지 권리를 확인하고 한 번만 편입 |

AI로 생성된 대량 예문은 규칙의 정확성을 보증하지 않는다. Nemotron Saju의 자기보고 validator 통과 결과는 독립 검증 전까지 데이터 게시자의 품질 설명으로만 취급한다. 비슷한 출생 시각·페르소나·문장 그룹을 식별해 학습/평가가 누출되지 않게 한다.

### 4.2 2026년 12월 AI 모델 비교

| 모델 | 구분·권리 | 권고 |
|---|---|---|
| [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) | Apache-2.0, 9B 멀티모달, 한국어 포함 다국어 | 우선 로컬 4-bit 시험 및 한국어 RAG 해석 기준점 |
| [Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) | 경량 계열 | GPU가 작거나 CPU 중심 개발 시 비교 대상으로 사용 |
| [Gemma 4 E4B-it](https://huggingface.co/google/gemma-4-E4B-it) | Gemma 4 다중 입력, E4B 경량 계열, 해당 모델 카드·LICENSE 확인 | 구조화된 저지연 운세/해몽 비교 후보 |
| [Gemma 4 26B A4B-it](https://huggingface.co/google/gemma-4-26B-A4B-it) | Apache-2.0 표시, MoE | 충분한 메모리가 있을 때 품질 비교 |
| [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) | 2026년 공개 Qwen3.8 계열 | 긴 리포트 및 한국어 품질 비교 후보 |
| [Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) | **2026-12-04 공개**, Apache-2.0. 기본 약 35B, 토큰당 활성 약 3.8B, PLE 약 20.5B 추가(약 56B 전체 규모) | 최신 상위 후보. 추론 환경의 PLE 및 양자화 지원, 자원·품질 검증 후 적용 |
| [SKT A.X-3.1](https://huggingface.co/skt/A.X-3.1) · [A.X-4.0-Light](https://huggingface.co/skt/A.X-4.0-Light) | Apache-2.0, 한국어 최적화 공개 모델 | 한국어 정중한 상담 문체 및 용어 비교 후보 |
| [SKT A.X-K2](https://huggingface.co/skt/A.X-K2) | Apache-2.0, 한국어 문화 및 주권 AI를 지향한 대규모 모델 | 고성능 서버 필요 가능성. 1차 비용 최적화 대상은 경량 모델 |
| [EXAONE 4.0](https://huggingface.co/LGAI-EXAONE/EXAONE-4.0-32B-GPTQ) | 해당 4.0 모델 NC 라이선스, 상업 사용에 별도 계약 필요 | 한국어 연구 비교 후보. 상업 운영 제외 |
| [K-EXAONE 기술 보고서](https://arxiv.org/abs/2601.01739) | 한국어·다국어, 대규모 모델 연구 | 한국어 벤치마크 참고. 해당 모델의 별도 라이선스 확인 |
| [Upstage Solar-Open-100B](https://huggingface.co/upstage/Solar-Open-100B) | Upstage Solar License 별도 조항 | 라이선스 및 100B 자원 조건 검토 후 상급 평가 후보 |
| [BGE-M3](https://huggingface.co/BAAI/bge-m3) | MIT, 다국어 dense/sparse/ColBERT 임베딩, 1024차원 | 한국어 지식 검색 우선 후보 |
| [Qwen3-Embedding-0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) | 다국어 임베딩, 소형 모델 | BGE-M3와 Korean retrieval 평가 후 채택 |

Qwen4의 모델 규모와 12월 7일 MTP 업데이트 등은 [공식 발표](https://huggingface.co/blog/qwen4), [공식 모델 저장소](https://github.com/QwenLM/Qwen4)에서 확인했다. 활성 파라미터 수만 보고 VRAM을 산정하지 않는다. PLE, 전체 가중치, KV 캐시, 비전 인코더와 동시 사용자 수를 고려한다. 24GB 등 다양한 GPU에서의 성공 사례는 커뮤니티의 특정 양자화·포크·오프로딩 조합으로 보고되며 제품의 처리량 보증 데이터로 취급하지 않는다. [LocalLLaMA 2026년 12월 토론](https://www.reddit.com/r/LocalLLaMA/comments/1ycdxl0/qwen435ba3b_benchmarks_evaluations_ts_stats/)

모델 선택은 후보 3~5개에 동일한 한국어 평가셋과 근거 데이터를 적용한 후 확정한다. 대규모 모델이 작고 검수된 지식 기반을 가진 경량 모델보다 항상 우수하다고 가정하지 않는다.

## 5. 지식 데이터 구축 전략

### 5.1 원전 및 권리 관리

| 분야 | 확보할 원전·참고 자료 | 편집 방향 |
|---|---|---|
| 사주 | [적천수](https://zh.wikisource.org/wiki/滴天髓), [궁통보감](https://zh.wikisource.org/wiki/窮通寶鑑), [삼명통회](https://zh.wikisource.org/wiki/三命通會), 자평진전 등 고전 판본. [3대 이론 비교 국회도서관 검색 기록](https://www.nanet.go.kr/detail/KDMT1201822063) | 고전 개념, 이론별 다른 규칙, 한자·한국어 별칭, 예외 사례 |
| 토정비결 | [디지털장서각 고도서](https://jsg.aks.ac.kr/dir/view?catePath=%EC%9C%A0%ED%98%95%EB%B6%84%EB%A5%98&dataId=ARC_kh2_je_a_vsu_C9A%5E9A_000), [민속박물관 전통 방법](https://folkency.nfm.go.kr/topic/detail/5167), [144괘 원문 부록을 포함한 RISS 학술 연구](https://m.riss.kr/search/detail/DetailView.do?control_no=83193bf97fe2db98ffe0bdc3ef48d419&p_mat_type=be54d9b8bc7cdb09) | 판본을 지정하고 144개 괘 및 월별 원전 대조, 학술 자료의 원문 소재와 이용 범위 확인 |
| 타로 | [The Pictorial Key to the Tarot](https://en.wikisource.org/wiki/File:The_Pictorial_Key_to_the_Tarot.pdf), [RWS 초기 카드판](https://commons.wikimedia.org/wiki/Category:Rider-Waite_tarot_deck_%28Roses_%26_Lilies%29) | 카드 상징·배열·조합과 현대 한국어 독자 해설 |
| 손금 | [Cheiro, Palmistry for All (1916)](https://www.gutenberg.org/cache/epub/20480/pg20480-images.html) | 전통 명칭·관찰 가능한 형태와 상징 도감 |
| 관상 | [관상 역사 개요](https://encykorea.aks.ac.kr/Article/E0004873), 마의상법 등 권리 확인한 고전 판본 | 얼굴 영역·문화적 용어·유래 및 자기성찰 콘텐츠 |
| 해몽 | [꿈 민속](https://encykorea.aks.ac.kr/Article/E0011278), [태몽](https://encykorea.aks.ac.kr/Article/E0058917), [Oneirocritica 1644년 판본](https://hermeticcloud.com/library/artemidorus-interpretation-of-dreams/) | 한국 상징을 우선하고 정황·감정 기반 해석, 현대적 질문 |
| 서양 점성술 | [Ptolemy, Tetrabiblos](https://works.www.wellcomecollection.org/works/b96j47fp) 퍼블릭 도메인 표시 자료와 천체 데이터 | 각도·행성·하우스·상징 규칙의 체계화 |
| 띠 | [십이지 민속](https://folkency.nfm.go.kr/topic/detail/5586), KASI 역법 | 12지지 상징과 문화별 달력 경계 |

고전 본문이 퍼블릭 도메인인 경우에도 현대 편집물·번역·주해·이미지 스캔·사이트 DB 이용 조건을 확인한다. KORCIS 및 [국립중앙도서관](https://nl.go.kr/NL/contents/N10200000000.do)에서 판본과 소장처를 확인한 후 구체적인 자료별 허락 범위를 확정한다. 민속 백과와 논문의 설명은 직접적인 권리 확인 없이 광범위한 텍스트를 복제하거나 DB로 전환하지 않고 원전 확인의 길잡이로 이용한다.

### 5.2 목표 데이터 규모(설계 목표)

| 데이터 그룹 | 초기 품질 목표 | 생산 방법 |
|---|---:|---|
| 달력 일자 테이블 | 1900~2100 날짜 약 73,414건 | 공식 자료 및 코드 계산 상호 대조 |
| 24절기 시각 | 201년 × 24 = 4,824건 | 공식 역서 및 천문 계산값 검증 |
| 명리 핵심 지식·규칙 | 500~1,000개 | 고전 개념별 정규화, 전문가 검토 |
| 토정비결 | 144 괘 총운 + 1,728 월별 항목 | 원전 판본 대조 및 독자 가공 |
| 타로 | 78 카드, 156 방향 의미, 12~20 배열법, 약 500~1,500 문맥별 해설 | 고전 + 허용 데이터 + 직접 집필 |
| 서양 점성술 | 12궁, 주요 행성 10개, 하우스 12개, 주요 각도 5개 및 관계 규칙 300~800개 | 기준 천체 계산 + 문헌 규칙 |
| 띠 | 12종, 60간지 관련 항목, 100~300 관계·날짜별 규칙 | 문화 자료 + 달력 연동 |
| 해몽 | 300~600 상징, 별칭, 1,000~2,000 문맥 해석 | 문화별 상징·행동·감정 테이블 |
| 성향 | 16 자가 유형 설명, IPIP 50문항, 5개 척도, 100~200 대화 조언 | 사용자 입력 및 공개 척도 |
| 손금·관상 도감 | 80~200 관찰/문화 항목 | 권리 확인한 문헌 및 직접 집필 |
| 한국어 AI 검수 예문 | 5,000~20,000개 1차 목표 | 승인 원천·독자 합성 데이터, 사실 검증 및 중복 제거 |
| 독립 벤치마크 | 1,000~2,000개 | 도메인별 정상·경계·오류·안전성 사례, 학습셋과 분리 |

전체 공개 데이터의 무조건적인 수집보다는 작은 지식 항목의 필드 완전성과 출처, 높은 검수 비율에 집중한다. 100만 행의 공개 합성 자료를 한 번에 운영 DB나 모델에 넣을 필요는 없다.

### 5.3 지식 레코드 표준

```json
{
  "id": "tarot.rws.major.00.upright.ko.v1",
  "domain": "tarot",
  "kind": "symbol_meaning",
  "language": "ko",
  "keys": ["card:00", "orientation:upright"],
  "tradition": "rider-waite-smith",
  "source_ids": ["src.waite.1910.edition-a"],
  "context_tags": ["new_beginning", "choice"],
  "meaning_ko": "새로운 선택을 생각해 보는 시기라는 전통적 해석",
  "reflection": "부담 없이 시도해 볼 수 있는 작은 변화는 무엇인가요?",
  "license_status": "reviewed",
  "review_status": "approved",
  "version": "1.0.0"
}
```

이는 데이터 필드 설계의 예시다. 실제 운세 DB에는 문장마다 근거, 전통, 적용 조건, 제외 조건, 원문 판본·페이지와 번역본 작성권, 검수자, 위험한 해석의 대체 표현을 기록한다. 검색 결과는 `review_status=approved`와 실제 용도에 대한 승인 상태의 데이터에 접근하도록 구성한다.

### 5.4 데이터 수집·정규화 흐름

1. 공개 사이트의 자료를 인벤토리에 등록한다. 원본 URL, 제목, 제작자, 게시일, 조회일, 판본, 유형, 스키마, SPDX/CC 종류와 원천 조건, 접근 및 배포 허용 범위를 기록한다.
2. 실제 상업·연구·자체 검증·이미지 배포 등 목적별 이용 권한을 확인한다. `approved`, `research_only`, `permission_required`, `unknown` 등 권리 상태를 기록한다.
3. 권리가 확인된 원본만 immutable raw 폴더에 수집한다. SHA-256, 버전·추출 로그를 생성한다. 한국어/Hanja, 한중일 간지, 카드 명칭·번역 별칭을 정규화한다.
4. 고전은 문헌·장·절·항목과 그 안의 작은 개념 단위로 나눈다. 명리 필드는 규칙·조건을 별도 테이블에 적재하고 저작권이 관리되는 현대 문장을 재작성한다.
5. 정확히 검색 가능한 ID 및 키워드를 만들고 의미 검색용 임베딩과 다국어 태그를 생성한다. 원본에 출처 ID를 연결한다.
6. 계산 사실·전통 근거·문체·불확실성·개인정보 안전성·저작권을 검수해 승인한다. 엔진 테스트와 지식 배포를 독립적으로 버전 관리한다.
7. 고정 독립 평가 데이터에 회귀 테스트를 진행한 뒤 새로운 데이터 버전의 승격을 기록한다. 문제 데이터는 롤백하고 출처·버전별 사용 이력을 확인한다.

## 6. 시스템 데이터 모델 및 API

### 6.1 권장 DB 모델

| 테이블 | 핵심 필드 / 제약 |
|---|---|
| `sources` | `id`, `url`, `creator`, `edition`, `license`, `origin_license`, `retrieved_at`, `hash`, `allowed_uses`, `rights_status` |
| `knowledge_entries` | `id`, `domain`, `kind`, `concept_key`, `ko_text`, `source_id`, `tradition`, `valid_conditions jsonb`, `version`, `review_status` |
| `knowledge_embeddings` | `entry_id`, `embedding_model`, `vector`, `embedding_version` |
| `calendar_days` | `date` PK, `lunar_y/m/d`, `leap_month`, `ganji_day`, `source_version` |
| `solar_terms` | `year`, `term_id`, `instant_utc`, `reference_time_zone`, `precision`, `source_version` |
| `calculation_policies` | `id`, `domain`, `version`, `options`, `source_ids` |
| `saju_rules` | `rule_id`, `tradition`, `condition jsonb`, `effect jsonb`, `source_id`, `version` |
| `tarot_cards` / `spreads` | 카드·덱·이미지 출처 ID, 배열·위치·정역 설정 |
| `tojeong_hexagrams` / `tojeong_month_entries` | 판본·괘 코드, 12월별 항목, `(edition, hexagram_id, month)` 유일성 |
| `dream_symbols` | 상징 ID·별칭·문화·행동·감정·해석 ID |
| `trait_items` / `trait_scales` | 문항·척도·역채점·버전·출처 |
| `user_profiles` | 고객 ID 및 선택형 최소 프로필(암호화 또는 보호된 저장), 보유기한 |
| `consents` | 사용자·목적·버전·동의/철회 일시 |
| `readings` | 유형·사용자·계산 요약·근거 ID·AI 결과·엔진/프롬프트/모델 버전·만료 |
| `tarot_sessions` | 세션 ID, 선택 순서·정역·추첨 설정·결과 |
| `daily_public_content` | `(date, domain, group, version)` PK, 검수 상태, 콘텐츠 |
| `feedback` | 결과 ID, 사용자 선택형 품질 평가 및 삭제 요구 반영 |
| `eval_cases` | 분리된 테스트 사례, 예상 계산 결과, 검수한 필수 근거 및 기대 행동 |

공용 데이터와 사용자 데이터는 저장 권한·공개 범위를 분리한다. 개인 기록 검색에 공용 RAG 인덱스를 재사용하지 않는다. 사용자 서비스 DB에서 삭제된 원본을 추론 로그·백업·벡터 인덱스에 지속 보관하지 않도록 수명주기를 설계한다.

### 6.2 엔진과 서비스 API 예시

- `POST /api/v1/saju/chart` — 입력 정규화 및 원국 계산
- `POST /api/v1/astrology/chart` — 출생 차트/트랜싯 정보
- `POST /api/v1/tojeong/reading` — 대상 연도·괘 ID 및 월별 자료
- `POST /api/v1/tarot/draw` — 무작위 카드 세션 생성 및 고정
- `GET /api/v1/daily/:date/:domain/:group` — 공개 검수 콘텐츠
- `POST /api/v1/compatibility/compare` — 동의된 참조 프로필, 근거 계산
- `POST /api/v1/dream/analyze` — 상징·감정·맥락 추출 및 풀이
- `POST /api/v1/traits/score` — 자가 응답 채점
- `POST /api/v1/palm/explain` — 클라이언트에서 확인한 손금 특징, 불확실성 포함
- `GET /api/v1/face-guide` — 얼굴 촬영 및 전통 도감 데이터
- `POST /api/v1/readings/generate` — 도메인별 근거를 이용한 해석 생성
- `GET /api/v1/readings/:id` 및 `DELETE /api/v1/readings/:id` — 개인 기록 조회·삭제

생년월일과 꿈 원문은 조회 URL의 쿼리스트링에 넣지 않는다. 권한 검증, 입력 스키마, 요청 크기 제한, rate limit, idempotency key, 삭제 기능, 동일 세션 카드 일관성을 제공한다.

## 7. AI 구성과 한국어 최적화

### 7.1 모델 파이프라인 설정

- 도메인 분류 및 구조화된 입력 추출. 가능한 업무는 코드를 사용하고, 복잡한 자연어만 AI에게 맡긴다.
- 계산 엔진의 `facts`에서 사주·별자리·일자·카드 등 근거 ID를 확인한다.
- DB 정확 매칭 → BM25 또는 문자 n-gram → 다국어 임베딩 top-k → 필요 시 reranker를 조합한다. 한자·한국어 명리 용어의 검색 누락은 동의어 사전으로 보완한다.
- 1차 retrieval top-k 12~20, 최종 컨텍스트 4~8개. 필수 규칙은 정확 키 매칭으로 포함시키고 관련 없는 상위 검색 결과를 제거한다.
- 로컬 LLM의 컨텍스트는 4~8K 토큰부터 평가하고, 짧은 운세 요청과 장문 리포트 요청에 필요한 입력 예산을 별도로 설정한다. 출력은 구조화 JSON으로 제한한다.
- 계산 및 사실 전달은 temperature 0~0.2를 출발점으로, 독자 문체 생성은 0.3~0.7을 평가 범위로 설정한다. 실제 모델의 권장 옵션과 평가 결과에 따라 조정한다.
- 언어 선택 `ko-KR`, 문체는 친절한 존댓말, 어려운 한자는 한글 설명을 붙이고 사용자가 선택한 관심사에 맞춰 결과를 구성한다.
- 검증에서 실패하면 원인을 제거한 입력으로 제한된 횟수만 재시도하고, 실패 시 검수된 규칙 템플릿을 제공한다.

RAG 구현 예로 [pgvector](https://github.com/pgvector/pgvector), [BGE-M3](https://huggingface.co/BAAI/bge-m3), [Qwen3-Embedding-0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B)를 검토한다. 로컬 AI의 구조화 응답은 [llama.cpp 파싱 및 grammar 지원](https://github.com/ggml-org/llama.cpp/blob/master/docs/development/parsing.md) 또는 GPU 서버의 [vLLM](https://docs.vllm.ai/)을 사용해 제약할 수 있다.

### 7.2 AI 해석 계약

다음은 결과의 공통 스키마 예시다.

```json
{
  "domain": "saju",
  "summary": "오늘 기억할 주제",
  "evidence": [
    {"source_type": "calculation", "fact_id": "fact.day_master"},
    {"source_type": "knowledge", "entry_id": "saju.element.wood.v2"}
  ],
  "sections": [
    {"topic": "relationship", "interpretation": "문화적 상징 풀이"},
    {"topic": "work", "interpretation": "오늘 돌아볼 활동 주제"}
  ],
  "reflection_questions": ["스스로 선택할 수 있는 작은 변화는 무엇인가요?"],
  "limitations": ["birth_time_unknown"],
  "versions": {"engine": "1.0.0", "knowledge": "2026-12", "prompt": "1.0.0"}
}
```

출력에 존재하지 않는 ID를 인용하거나 출생 정보를 다시 계산하여 수정하는지 검사한다. 사주 신살이나 용신 해석 등 관법 차이가 있는 항목에는 적용한 정책을 표기한다. 문장 생성 후 사실값이 바뀌었거나 미래를 확정적으로 단정하는 표현은 안전한 템플릿으로 처리한다.

### 7.3 파인튜닝은 실측 이후

1. RAG와 규칙 엔진으로 최소 기능을 완성한다.
2. 평가에서 반복되는 한국어 문체 문제·출력 형식·도메인 용어 불일치가 확인되면 승인된 원천에서 5K~20K 훈련 예제로 LoRA/QLoRA를 검토한다.
3. 추천 시작 실험값은 rank 16/32, alpha 32/64, lr 1e-4~2e-4, 1~3 epoch이다. 실제 배치 크기, sequence length, 모델·프레임워크, 메모리, 학습곡선에 맞춰 변경한다. 추가 과금 없는 로컬 환경 확인이 전제다.
4. 독립 검증셋을 활용해 overfitting, 출처 근거 보존, 한국어 유창성, 일반 질문 응답 및 위험 문장을 평가한다.
5. 명리학의 정책에 따라 바뀌는 숫자·규칙 데이터는 지식 DB와 코드에서 수정 가능하게 유지한다. 오래된 원전 정보를 고치기 위한 반복 파인튜닝 비용을 줄인다.

## 8. 품질 평가 및 출시 기준

| 평가 | 초기 목표 또는 제안 |
|---|---|
| 만세력 검증 | 공식 기준과 동일하도록 승인된 범위의 일자·윤달·일간지 검사. 정책 경계와 공식 테스트 케이스 통과율 100% |
| 24절기/점성술 | 공식 월력요항·JPL 등과 오차를 기록. 별자리 경계와 측정 정밀도 차이를 사용자가 볼 수 있게 표시 |
| 명리 파생 규칙 | 오행 합계, 지장간·십신·규칙 ID 일치, 날짜 경계·미상 시간 사례 |
| 토정비결 | 144개 괘 완전성, 1,728개 월별 항목 유일성, 판본별 수표 및 알려진 사례 검산 |
| 타로 | 78장 유일성, 무복원, 정역 설정 준수, 동일 세션 재현, 카드·위치 정보 변경 금지 |
| 성향 | 역채점/결측/동점 정책, 잘못된 입력 재확인, 사용자 자가 선택한 유형 일치 |
| 해몽 | 상징·감정 추출 정밀도/재현율 및 문맥에 맞는 검색·해석, 수동 검수 |
| 손금 | 선별 Dice/IoU, 곡선 거리, 손별 분리 평가, 선별 abstention 빈도와 잘못된 검출률, 다양한 촬영 상태에서 비교 |
| 관상 | 랜드마크 및 촬영 품질/실패율, 개인정보 제거, 사진 없는 경로. 얼굴을 통해 성격이나 능력을 예측하는 지표 배제 |
| RAG | 필수 근거 recall@k 90~95% 목표, 존재하지 않는 인용 ID 0개, 출처 권리 확인 |
| 생성 | 스키마 유효율 99% 이상과 필수 수치/카드 사실 보존 100%를 목표로 테스트, 한국어 자연스러움 인간 평가 |
| 시스템 | 동시 요청·새로고침·오류 복구·중복 과금 방지, 접근권한·삭제 회귀 검사 |

캘린더 경계 평가는 반드시 2월 입춘 전후, 절입 ±1분/1시간, 자시·자정, 음력 윤달, 큰달·작은달, 1900~2100 경계 및 오류 입력, 한국 역사 표준시와 서머타임, 해외 DST, 출생시간 미상 등을 포함한다. 대운 순역과 기산법은 정한 관법의 표준 예제와 대조한다.

한국어 공개/비공개 평가셋의 예시 분배는 사주 250, 토정 150, 타로 150, 별자리·띠·일일 150, 궁합 100, 해몽 100, 성향 100, 사진형 검출·응답 필수 검수 100, 안전성 100 등 총 1,200건이다. 실제 검증은 각 도메인의 작은 골든셋에 독립 경계 케이스를 추가한다. 평가 집합은 모델 최적화에 사용한 사례와 사람·원문·페르소나 그룹을 나눠 분리한다.

## 9. 웹 제품 및 운영 구조

### 9.1 사이트 구성

- 홈 `/` — 오늘의 통합 운세, 쉬운 개인화 시작, 11개 메뉴 카드.
- 오늘의 운세 `/today` — 날짜별 기록과 개인/공용 콘텐츠.
- 계산형 `/saju`, `/tojeong`, `/zodiac`, `/animal-zodiac`, `/compatibility`.
- 상징형 `/tarot`, `/dreams`(상징 사전 포함), `/personality`.
- 촬영형 `/palm`, `/face` — 촬영 안내, 브라우저 처리, 수동 수정 또는 도감 경로.
- `/my` — 동의를 통해 저장한 기록, 프로필과 삭제·공유 설정.
- `/guide`, `/method`, `/privacy`, `/sources` — 전통 방식, 데이터 출처, 검수 시점, 개인정보 안내.

공개 카드 사전 78장, 꿈 상징 사전, 12띠와 별자리의 검수 설명은 정적 HTML로 제공한다. 공개 콘텐츠는 서버·CDN 캐시를 활용하며 개인 결과는 비공개 처리한다. 공유 카드에는 이름, 실제 생년월일, 사진, 상대 개인정보가 들어가지 않도록 기본 선택 상태를 설계한다.

### 9.2 추천 기술 스택

초기 로컬 모노레포는 `apps/web`, `packages/calendar`, `packages/fortune-rules`, `packages/vision`, `packages/schema`, `data/`, `evals/` 단위로 시작한다. React/TypeScript 및 Next.js 계열 또는 Vite를 웹에 적용하고 계산 코드를 공용 TS 모듈로 제공한다. Python은 정밀 천문 비교, 문헌 OCR/정규화, 임베딩, 손금 학습·추론 등 필요한 기능에만 적용한다.

로컬 DB는 SQLite이며 출시 전 다중 사용자 및 RAG 수요에 맞춰 PostgreSQL+pgvector를 도입할 수 있다. 규모가 작은 지식 베이스는 초기에는 JSONL/SQLite의 정확 키 검색과 full-text 검색으로 충분할 수 있다. 공개 페이지는 정적 생성·CDN, 개인화 응답은 서버 또는 로컬 계산을 사용한다. 클라이언트 추론에는 WebAssembly/ONNX Runtime Web와 경량 모델을 검토하고, 필요시 서버 Python/FastAPI 및 GPU 추론을 추가한다.

### 9.3 개인정보·AI 표시

생년월일, 얼굴·손바닥 사진, 상대의 개인정보, 꿈 내용은 최소로 처리한다. 본인 사진은 브라우저 메모리에서 처리하여 기본적으로 서버에 전송하지 않고, 명시적인 기능 목적 없이 식별용 얼굴 또는 지문 템플릿을 생성하지 않는다. 꿈·사진·출생정보의 저장 여부를 사용자가 선택하고, 보관 기간·삭제 기능을 제공한다. 초대받은 상대는 자기 정보를 직접 제공한다.

한국 개인정보 보호법은 민감정보 처리 및 국외 이전에 대한 조건을 두고 있다. 시행령의 생체인식 정보 범위는 특정 개인을 알아보기 위해 기술적으로 생성한 신체·생리·행동 정보를 포함한다. 일반 사진과 식별용 생체인식정보의 처리는 실제 용도에 맞춰 법적 근거를 판단한다. 해외 추론/호스팅에는 처리 목적, 위탁·국외이전, 보유 기간 등 적절한 검토를 선행한다. [개인정보 보호법](https://www.law.go.kr/법령/개인정보보호법) · [시행령 생체정보 조항](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&lsiSeq=283503&joNo=0018&urlMode=lsScJoRltInfoR) · [국외 이전 제28조의8](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029331979)

2026년 시행된 인공지능기본법의 투명성 의무를 고려해 서비스를 안내할 때와 AI가 생성한 결과를 보여줄 때 AI 사용 사실을 표시한다. 서비스 구성에 적용되는 표시 방식과 사업자 의무는 출시 시 검토한다. [제31조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031810729) · [국가 정책브리핑](https://www.korea.kr/news/policyNewsView.do?newsId=148958380)

서버에는 개인별 접근 통제, TLS, 암호화 키 관리, CSRF·XSS 대응, 파일 검증, 모델 입력·출력 로그 최소화, 삭제 및 보유 정책, 비용 제한을 적용한다. 이용자가 위기 상황, 질병, 투자, 법률 또는 개인의 중요한 의사결정을 운세 결과에 맡기려는 경우에는 실제 도움을 받을 수 있는 일반적 안내로 전환한다. 이 설계는 법률의 최종 적용 판단을 대체하지 않는다.

## 10. 운영 비용 시나리오

아래는 가격 조사와 계산 예시다. 실제 구독/배포/API 호출/모델 학습은 실행하지 않았다. 제공사 정책과 요금은 출시 시 다시 확인하며 사용자가 별도 지출을 승인한 범위에서만 활성화한다.

| 항목 | 2026-12 조사 조건 또는 설계안 |
|---|---|
| 기존 PC + SQLite + 오픈 가중치 로컬 추론 | 외부 API 별도 비용 없이 개발 가능. PC 용량, GPU·RAM 및 전력 여유에 따라 성능 결정. 기존 장비의 실측 필요 |
| KASI 무료 공공데이터 | API 페이지 무료 및 개발계정 신청 가능 트래픽 10,000 표시. 등록·갱신 조건 확인 후 기준 데이터를 캐시 |
| Cloudflare Workers Free | 100,000 요청/일, 호출당 CPU 10ms 등 제한. 단순 API/정적 콘텐츠 후보. AI 및 복잡한 계산 경로는 별도 자원 필요. [공식 가격](https://developers.cloudflare.com/workers/platform/pricing/) |
| Cloudflare D1 Free | 일 500만 행 읽기·일 10만 행 쓰기, 스토리지 제한 등. SQLite형 비벡터 DB 대안. [공식 가격](https://developers.cloudflare.com/d1/platform/pricing/) |
| Supabase Free | DB 프로젝트당 500MB 및 월간 활성 사용자 50,000 등 포함 한도. [공식 가격](https://supabase.com/pricing) |
| Vercel | Hobby는 개인·비상업 용도 조건 명시. Pro는 월정액과 사용량 비용이 적용될 수 있다. [공식 가격](https://vercel.com/pricing) |
| HF Inference Providers | 모델/제공사별 종량제, 계정 조건별 월 크레딧, 크레딧 구매 또는 결제 플랜이 연계될 수 있다. 무료 범위 미확정 시 호출하지 않음. [공식 과금](https://huggingface.co/docs/inference-providers/pricing) |
| HF Inference Endpoint | 공개 가격표 예시 NVIDIA L4 24GB 시간당 $0.80. 시간당 컴퓨팅·복제본 과금, 계정 요건·스케일링 조건 확인 필요. [가격표](https://huggingface.co/pricing) · [엔드포인트 과금](https://huggingface.co/docs/inference-endpoints/en/support/pricing) |
| 상용 LLM API 선택지 | 아래 사용량 산식으로 사전 승인 범위를 계산. [OpenAI GPT-5 mini 모델 가격](https://developers.openai.com/api/docs/models/gpt-5-mini) |

예를 들어 공개 API 제공 가격 기준 GPT-5 mini 입력 $0.25/백만 토큰, 출력 $2/백만 토큰을 사용하고 1회 입력 2,500토큰, 전체 과금 출력 700토큰이라고 가정하면 다음과 같다. 원화 실 결제액은 환율·부가세에 따라 달라질 수 있다. 모델 및 가격은 예시이며 실제 품질 비교 후 결정한다.

| 월 AI 생성 횟수 | 예시 토큰 계산 | AI 사용량 비용(USD, 세금·기타 제외) |
|---:|---|---:|
| 1,000 | 입력 2.5M, 출력 0.7M | $2.025 |
| 10,000 | 입력 25M, 출력 7M | $20.25 |
| 50,000 | 입력 125M, 출력 35M | $101.25 |
| 100,000 | 입력 250M, 출력 70M | $202.50 |
| 100,000 서비스 조회 중 10% AI 신규 생성 | 10,000 생성, 나머지 사전 생성 또는 규칙 캐시 | $20.25 |

실제 API 비용에는 숨은 추론 토큰, 재시도, 리포트 길이, 벡터 임베딩, 이미지 입력, 무료 크레딧·할인 조건, 모델별 가격 등이 영향을 준다. 다섯 도메인 통합 리포트에서 각 호출을 따로 실행하면 그 횟수만큼 사용량이 추가되므로 계산·검색 결과를 합쳐 필요한 경우에만 긴 해석을 생성한다.

시간당 $0.80의 L4 엔드포인트가 30일 24시간 가동된다는 단순 가정은 $576이고, 60시간만 실제 과금되어도 $48이다. 콜드 스타트, 최소 복제본, 리전, 파일 저장, 트래픽, 플랜 조건은 개별 제공사 조건을 확인한다. 자기 장비가 있다면 먼저 로컬에서 처리량을 재고, 공개 사용량이 늘면 API 형태와 전용 GPU 형태를 비교한다.

비용 승인 전 운영 설계는 로컬 전용, 외부 호출 비활성화, 무료 제공 범위에서 중단, 초과 자동 결제·업그레이드·갱신 및 유료 fallback 비활성화로 설정한다. 도메인·메일·CDN·스토리지·호스팅 및 GPU를 구매/사용하는 단계에서는 각각 목적·기간·예산·자동 과금 조건을 사용자에게 설명하고 승인받는다.

현재 프로젝트 환경에서 PC 하드웨어 세부 정보 접근이 제한되어 GPU 메모리와 RAM을 확인하지 못했다. 4-bit dense 모델의 순수 가중치 용량 산식은 `전체 파라미터 수 × 0.5 bytes`이며, 양자화 메타데이터·KV 캐시·런타임·비전 인코더·운영 여유를 추가해야 한다. 예를 들어 9B 모델은 단순 가중치 이론값 약 4.5GB지만 실제 필요 메모리는 더 크다. 로컬 장비를 확인한 후 모델, 컨텍스트와 동시 사용자 수를 확정한다.

## 11. 커뮤니티·시장 사례에서 검증할 제품 요소

| 사례와 출처 | 설계에 반영할 점 |
|---|---|
| [신한라이프 공식 무료 운세](https://www.shinhanlife.co.kr/hp/cdhg0130.do) 및 [신한그룹 운세 서비스 안내](https://www.shinhangroup.com/kr/archive/insight/extend/detail/33324) | 회원가입 없이 기간별 운세·토정비결·타로·궁합에 접근할 수 있는 구성. 가벼운 진입 경험 참고 |
| [포스텔러](https://app.forceteller.com/) · [포스텔러 만세력](https://pro.forceteller.com/app/) | 다양한 운세 콘텐츠와 전통 계산 도구를 함께 제공하는 시장 사례 |
| [점신 2027 앱 공식 등록](https://play.google.com/store/apps/details?gl=kr&hl=ko&id=handasoft.mobile.divination) | 관상·사주·타로·궁합·띠별운세 및 새해 콘텐츠의 계절적 수요 참고 |
| [헬로우봇 2027 앱 공식 등록](https://play.google.com/store/apps/details?gl=kr&hl=ko&id=com.thingsflow.hellobot) | AI 채팅 기반 해몽과 연애·타로·일일 운세 흐름, 운영사의 자체 운세 콘텐츠 규모를 참고 |
| [fortune-org/fortune-platform](https://github.com/fortune-org/fortune-platform) | 한국어/영어 사주·타로·별자리 공통 플랫폼 및 검증 구조 참고 |
| [riccio-ryu/todays-vibe](https://github.com/riccio-ryu/todays-vibe) | 여러 운세 기능과 생각해 볼 수 있는 메뉴 구조 참고 |
| [fortune-teller-app/fortune-teller](https://github.com/fortune-teller-app/fortune-teller) | 타로·손금·해몽·점성술 통합 AI 웹앱 구조의 비교 사례 |
| [Reddit 2026 타로 앱 경험](https://www.reddit.com/r/Divination/comments/1strfwd/what_tarot_apps_if_any_do_you_actually_connect/) | 하루 한 장, 기록, 학습, 빠른 접근 기능의 이용자 니즈 참고 |
| [Reddit 타로 추첨 관련 의견](https://www.reddit.com/r/Timingai/comments/1uwlto7/tarot_readings_in_the_app/) | AI가 카드 추첨을 마음대로 바꾸는 것처럼 보이는 문제에 대응하는 재현 가능한 무작위 세션 |
| [Reddit BaZi의 시간 보정 토론](https://www.reddit.com/r/ChineseZodiac/comments/1r2fug7/can_anyone_give_me_my_four_pillars_i_keep_getting/) | 출생 시각 기준·야자시·절입·진태양시의 투명한 설정과 비교 테스트 |
| [Reddit 일일 점성술 의견](https://www.reddit.com/r/astrology/comments/1b7jve0) | 개인 차트 기반의 구체성, 하루 결과의 일관성 |
| [MediaPipe 공식 포럼 라이선스 문의](https://discuss.ai.google.dev/t/mediapipe-face-landmarker-license-coverage-and-third-party-hosting-clarification/197824) | SDK와 모델 아티팩트·이미지 데이터 권리를 각각 확인 |
| [LocalLLaMA Qwen4 사용기](https://www.reddit.com/r/LocalLLaMA/comments/1ykppjj/i_got_qwen435ba3b_running_at_142_toks_with_1m/) | 양자화와 RAM/GPU 오프로딩 실험 가능성. 환경 의존 수치이므로 재현 시험 필요 |

커뮤니티는 개인의 의견·자가 보고 환경이 중심이다. 사례의 사용량, 성능, 점술 정확도 등을 대표 조사나 과학적 검증과 같이 해석하지 않는다. 경쟁 웹의 디자인·문장·공개 콘텐츠를 그대로 가져오지 않고 필요한 사용자 경험을 독립적으로 설계한다.

## 12. 구축 순서 및 산출물

| 기간(1인 개발 가정) | 핵심 작업 | 완료 조건 |
|---|---|---|
| 1주차 | 로컬 프로젝트 구조, 출처 인벤토리, 11개 엔진 계약 및 UI 흐름 | 데이터 권리 원장, 계산 정책표, 테스트 계획, 기본 화면 |
| 2~3주차 | KASI 기준 자료·만세력 검증, 사주/띠·별자리/일일·타로 핵심 | 공식 기준과 경계 테스트, 78개 카드, 공용 운세 캐시 |
| 4~5주차 | 토정 144괘, 궁합의 구조, 해몽 사전 및 자기성향 | 판본·해석 출처, 144괘 구조 완전성, 50문항 채점, 상징 추출 |
| 6~7주차 | 한국어 지식 DB·RAG·모델 후보 평가, 통합 리포트 | 존재하는 근거 ID만 사용, 계산값 유지, 모델 성능·비용 비교 |
| 8~9주차 | 손금 촬영·ROI·검출/수동 수정, 관상 도감과 촬영 보조 | 사진 없이도 사용 가능, 선 인식·촬영 실패 처리, 개인정보 흐름 검사 |
| 10~12주차 | UX·접근성·SEO·익명 이용, 성능·권리·보유 정책·보안 검증 | 11개 기능의 완료 조건, 데이터/AI 버전 고정, 테스트 결과 문서 |
| 이후(3~6개월) | 검수 콘텐츠 확장, 선택적 파인튜닝, 전용 손금 데이터 학습·개선 및 운영 | 실제 지표 기반으로 비용과 모델/데이터 확대 여부 결정 |

이 기간은 검수·자료 권리 확보 여부와 개발 인력에 따라 변동되는 추정값이다. 초기 자체 수작업 검수 및 손금 사진 수집을 병행할 경우 추가 기간이 필요할 수 있다.

### 프로젝트 폴더 권고

```text
apps/web/
packages/schemas/
packages/calendar/
packages/fortune-rules/
packages/vision/
packages/ai/
data/source-registry/
data/reference/calendar/
data/reference/knowledge/
data/reference/tarot/
data/reference/tojeong/
data/evaluation/
evals/calendar/
evals/vision/
evals/generation/
```

### 무엇이 TODAYLUCK의 장기 자산이 되는가

1. 공식 자료와 일치하는 한국 만세력 및 경계 테스트.
2. 원천·판본·권리를 추적할 수 있는 자체 한국어 운세 지식 베이스.
3. 11개 서비스의 공통 데이터 계약과 서로 연결되는 선택형 개인 프로필.
4. 실제 손금선을 식별하고 사용자가 확인할 수 있는 사진 처리 경험.
5. 검수된 한국어 해석, 독립 평가 데이터, 사용자의 통제권과 저렴한 캐시 구조.

## 13. 조사 범위와 미확인 사항

- 조사는 공개 웹, GitHub 공개 저장소·이슈, Hugging Face 공개 모델·데이터셋 카드, Kaggle, AI-Hub, 공공데이터·국가법령정보센터, 국립문화기관 자료, 학술 논문 및 Reddit/Google AI 개발자 포럼을 이용했다. 검색 결과와 원문을 대조해 출처를 각 항목에 연결했다.
- 유료 검색·호스팅·추론·학습·저장소 생성, API 등록 및 실제 호출, 모델 가중치 다운로드는 수행하지 않았다. 별도 과금은 발생시키지 않았다.
- 문서상 수량·라이선스·기능의 실물 검증과 엔드투엔드 실행은 아직 수행하지 않았다. 특히 사주 라이브러리 간 시각 및 관법 차이, 토정비결 144괘 완전한 원문과 수표의 권리, 손금 학습 데이터의 이미지 동의, 모델 가중치 권리 및 GPU 자원은 개발 단계에서 검증해야 한다.
- 2026년 12월 18일까지 접근 가능한 공개 자료가 범위다. 미색인·비공개·삭제 자료, 각 포럼의 모든 글과 저장소, 상업 사업자의 내부 자료를 완전히 탐색했다는 의미는 아니다. 후보 적합성은 실제 한국어 벤치마크와 사용자 테스트에서 결정한다.

**결론** — 한국형 만세력과 정확한 자가 입력을 공유하는 11종의 운세를 먼저 만들고, 고전·허용 자료로 구축한 지식 DB를 근거로 AI 해석을 제공하는 방식이 비용 및 정확도 측면에서 가장 합리적인 시작점이다. 초기 개발은 로컬과 공개 데이터 기반으로 수행할 수 있고, 상업 서비스를 위한 비용과 운영 환경은 사용량 검증 후 결정한다.
