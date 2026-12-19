# TODAYLUCK Daily MBTI · 통합 운세 온톨로지 · MCP 확장 브리핑

**기준일 2026년 12월 18일(KST)**

기존 [11종 통합 운세 플랫폼 구축 설계](TODAYLUCK_AI_통합_구축설계_2026-12.md)에 추가하는 제품·데이터 설계다. 손금, 관상, 사주, 타로, MBTI, 해몽, 데일리 운세, 별자리, 띠별 운세, 토정비결, 궁합의 11개 기능을 공통 지식 구조와 사람 중심의 프로필로 연결한다.

홈 화면의 첫 방문 훅, 클릭 경로, 회원가입 전환, 서비스 간 연계, 재방문 및 SNS 숏폼 자동 렌더링 흐름은 [UX 워크플로우·바이럴 성장 설계](TODAYLUCK_UX_워크플로우_바이럴_성장설계.md)에 이어서 정의했다.

## 1. 이번 아이디어의 사업 정의

**한 사람의 기본정보로 가능한 모든 전통 운세 계산을 실행하고, 사용자가 선택한 성향과 일일 운세, 꿈·사진·관계 기록까지 연결하여 오늘의 종합 성향 가이드와 상세 운세 데이터를 제공하는 플랫폼**이다. 같은 계산 결과와 근거를 웹, 앱, API, MCP에서 사용할 수 있다.

세 가지 제품이 같은 엔진을 공유한다.

| 제품 | 설명 |
|---|---|
| TODAYLUCK 소비자 웹 | 사주·타로·손금 등 11개 메뉴, 내피셜 vs 니피셜, 오늘의 3종 운세와 Daily MBTI 카드 |
| TODAYLUCK 지식·데이터 엔진 | 한국 역법 계산, 전통 점술 룰, 출처·라이선스·검수·버전이 연결된 온톨로지, 사용자 동의에 기반한 프로필 기능 |
| TODAYLUCK MCP/API | AI 비서와 외부 개발자가 구조화된 운세 근거 및 동의된 개인 리포트를 요청할 수 있는 인터페이스 |

제품의 차별화는 많은 운세 메뉴, 다양한 한국어 설명, 오늘의 성향 모드, 조회 가능한 지식 및 출처, 하나의 프로필로 가능한 통합 결과가 같은 구조를 사용한다는 점에 있다.

## 2. 유사 서비스 조사 결과

### 2.1 Daily MBTI 및 성향과 운세를 결합한 제품

| 서비스 | 공개적으로 확인한 기능 | TODAYLUCK과의 관계 |
|---|---|---|
| [MBTI Today](https://apps.apple.com/dz/app/mbti-today/id6762769245) | 5개 일일 상황 질문으로 그날의 성향 유형, 행운 요소, 일일 조언·궁합·달력·공유 카드 제공 | 매일 새로운 유형을 출력하는 UX와 직접 유사 |
| [TypeDay: Daily MBTI Fortune](https://apps.apple.com/us/app/typeday-daily-mbti-fortune/id6803381964) | 기존 MBTI, 별자리, 혈액형으로 일일 조언 생성, 타로·궁합·기록 기능 | 기본 유형과 일일 운세의 결합, 재방문 기능에서 가까운 사례 |
| [오늘은 이렇게](https://play.google.com/store/apps/details?hl=ko&id=com.oneureureohge.app) | 사주·오행·별자리·타로·MBTI를 결합한 한국어 오늘의 메시지 | 국내에서 특히 유사한 일일 통합 해석 |
| [Personology](https://www.personology.space/) | 출생 차트와 MBTI를 연결한 개인 Blueprint, 일일 트랜싯, 타로, 일기, 궁합, AI 가이드 | 기준 성향과 출생 차트 기반 개인 프로필이 유사 |
| [Mirror](https://mirror-hq.com/) | MBTI·에니어그램·Big Five·DISC·Human Design·여러 점성술·수비학을 하나의 프로필로 읽는 AI | 서로 다른 체계의 공통점·차이를 연결하는 종합 프로필에서 가장 가까운 사례 |
| [Totune](https://play.google.com/store/apps/details?id=com.owo.totune) | 16개 성향 유형별 타로 해석, 일일 운세·행운 콘텐츠 | 타로의 성향별 개인화 참고 |
| [Mystical Orion](https://mbtitarot.com/tarot/) | 성향 유형별 타로, 사주, 별자리 운세, 성향 궁합 | 한국어 타로·성향 결합 사례 |
| [ORAI](https://play.google.com/store/apps/details?id=kr.com.orai) | 사주, 일일 운세, MBTI, 별자리, 혈액형, 바이오리듬, 궁합 | 여러 모듈을 같은 앱으로 제공하는 사례 |
| [MBTIID](https://www.mbtiid.com/) | MBTI 오늘의 운세, 띠별 운세, 별자리, 여러 자기이해 콘텐츠 | 일일 성향/운세 메뉴와 공유형 콘텐츠 참고 |

### 2.2 내피셜 vs 니피셜과 유사한 제품

| 서비스 | 확인 내용 |
|---|---|
| [insightof.me](https://insightof.me/) | 친구들의 성향 평가를 받아 Big Five 및 유형을 산출하는 협업형 서비스 |
| [타입스의 타인이 보는 나 방식 소개](https://health.tali.kr/mbti-%EB%AC%B4%EB%A3%8C%EA%B2%80%EC%82%AC-%ED%83%80%EC%9D%B8%EC%9D%B4-%EB%B3%B4%EB%8A%94-%EB%82%98) | 자신의 프로필 링크를 친구에게 전달해 유형을 비교하는 사례. 현재 운영 상태는 별도 확인 필요 |
| [알파페이스 관상 MBTI](https://alphaface-ai.com/facembti/) | 사진으로 유형을 예측한다고 홍보하는 서비스. 제공자의 주장이며 정확성이나 타당성이 입증되었다는 의미는 아님 |

실제로 타인의 평가와 자신의 응답은 관점에 따라 차이를 보일 수 있으며, 관계 종류가 평가에 영향을 준다는 연구가 있다. 따라서 친구 참여형 니피셜은 답변자의 실제 자기보고·타인 관찰 설문에 기반하도록 하고, 관상이나 손금으로 실제 성격을 판단하는 방식은 사용하지 않는다. [2024년 self/observer agreement 연구](https://www.sciencedirect.com/science/article/pii/S0092656624000771)

### 2.3 11개 운세의 통합 제품

| 서비스 | 확인한 범위 |
|---|---|
| [헬로사주](https://hellosajuapp.com/about) | 사주, 궁합, 토정비결, 타로, 관상, 손금, 점성술, 띠별·기간별, MBTI 궁합, 해몽 등 42개 서비스라고 소개 |
| [Soulcard](https://www.soulcard.app/en) | 사주·타로·MBTI·서양 점성술·토정비결·궁합·일일운세·수비학을 제공한다고 소개 |
| [MBTI Luck](https://dcode-labs.com/mbti-luck/) | 공개 검색 자료상 MBTI와 사주 결합, 관상·손금 AI 분석을 소개. 상세 제품 페이지 검증은 제한적 |
| [Astrosign/AI Astrologer](https://play.google.com/store/apps/details?hl=en-US&id=com.ai.astrology.tarot) | 얼굴·손금 사진 처리, 일일 운세·점성술·타로·궁합과 AI 상담을 제공한다고 소개 |
| [taibu 오픈소스 프로젝트](https://github.com/hhszzzz/taibu/blob/master/README.en.md) | BaZi, 타로, MBTI, 관상, 손금, 궁합, 해몽 등 다수의 동서양 체계를 통합한다고 설명 |

### 2.4 핵심 데이터 기술 및 MCP 경쟁 사례

| 서비스·프로젝트 | 공개적으로 확인한 기술 |
|---|---|
| [Return to Your Self](https://returntoyourself.me/how-its-built) | 서양 점성술 온톨로지, 근거가 연결된 지식 그래프, 출생 차트 계산과 해석의 연결. 계산·지식 그래프 접근이 유사 |
| [Semantic Tarot Library](https://hexwitches.github.io/semantic-tarot-library/) · [GitHub](https://github.com/hexWitches/semantic-tarot-library) | 417개 엔티티 규모의 타로 지식 그래프와 RDF/Linked Open Data, 카드·덱·아티스트·역사 관계 |
| [OxiEphemeris RDF](https://docs.rs/crate/oxiephemeris-rdf/latest) | 점성술 차트에서 RDF 그래프 생성, SKOS 어휘와 PROV-O 출처 구조 |
| [TarotSchema](https://www.tarotschema.com/console/console.portal) | AI 개발·시맨틱 검색을 위한 카드 데이터와 통제 어휘, 스키마 구조 MIT 표기. 실제 카드 콘텐츠 조건은 별도 검토 |
| [fortune-telling-core](https://moriyoshi.github.io/fortune-telling-core/) | 사주·점성술·타로·주역·수비학 등 여러 점술을 소프트웨어 엔진으로 제공하며 추첨형과 계산형 기능을 구현 |
| [FateTell MCP](https://fatetell.com/mcp/docs) | 저장한 출생 프로필, BaZi 차트, 달력, 개인 일일운세 등을 MCP를 통해 조회. 호스트 AI가 제공된 데이터를 해설 |
| [Vedika MCP](https://vedika.io/mcp) | 48가지 도구로 인도·서양 점성술·BaZi·타로·수비학 등을 지원한다고 소개 |
| [AskingFate](https://askingfate.com/mcp-integration) | 웹 및 원격 MCP를 통해 타로·별자리·BaZi·호환 차트와 운세 제공. [변경 이력](https://askingfate.com/changelog)에서 MCP 위젯 확장 확인 |
| [DivineAPI MCP](https://developers.divineapi.com/mcp) | 여러 점성술 및 운세 기능을 외부 AI에 제공하는 API/MCP 상품 |
| [cafe-mcp](https://github.com/dangamsoft/cafe-mcp) | 한국 사주 4주, 오행, 격국, 용신 후보, 만세력 등 6개 MCP 도구 |
| [Legend Saju](https://github.com/SihyeonJeon/legend-saju) | 출처 추적 가능한 명리 계산 엔진 및 MCP 등록 내역 소개 |
| [molpass/mcp-tojeong](https://github.com/molpass/mcp-tojeong) | 토정비결 144괘 계산·총운 및 월별 구조화 데이터, 오프라인 도구 |
| [Tarotoo MCP](https://github.com/Tarotoo-com/tarotoo-mcp-server) | RWS 타로 78장 의미 데이터 API 및 MCP 도구 |

**시장 판단**

Daily MBTI, 사주·MBTI·타로 통합, 일일 운세, 사진형 운세, 온톨로지, 운세 MCP 자체는 각각 유사 사례가 확인되었다. 이번 공개 검색 범위에서는 한국형 11개 도메인, 기준 성향 + 띠/별자리/타로의 당일 변형 모드, 자가/친구 관점 비교, 근거의 종류와 출처를 갖춘 온톨로지, 단일 개인 프로필 API/MCP를 모두 공개적으로 제공한다고 명확하게 확인된 동일한 서비스는 발견하지 못했다. 경쟁사의 내부 기술과 미색인 서비스를 포함한 전수조사 결과를 의미하지는 않는다.

따라서 출시 검증에서 가장 집중할 경쟁 제품은 국내 **오늘은 이렇게, 헬로사주, Soulcard**, 해외 **TypeDay, MBTI Today, Mirror, Personology**, 데이터 인프라 **AskingFate, FateTell, Return to Your Self**이다.

## 3. Daily MBTI 제품 설계

### 3.1 기준이 되는 성향

사용자는 기존에 알고 있는 유형을 직접 입력한다. 유형이 미확정이면 공개 문항을 이용한 자기성향 검사 및 자기확인 질문을 제공할 수 있다. MBTI® 공식 도구의 문항, 상표, 결과 명칭과 사용 권한을 확인한다. Daily MBTI는 **운세를 결합한 오락형 당일 성향 모드**라는 사용 의미로 내부 설계를 시작한다. 공개 브랜드명은 독자적인 명칭과 공식 도구 참조 표현의 이용 조건을 확인하여 정한다. [MBTI 공식 상표·허가 지침](https://www.myersbriggs.org/using-type-as-a-professional/mbti-permission-trademarks/) · [IPIP 공개 성향 문항](https://ipip.ori.org/)

이 설계에서는 사용자의 '내피셜 vs 니피셜'을 본인의 관점과 외부 관점의 비교로 해석했다. 실제 타인과 AI가 생성한 외부 관점은 각자의 출처가 표시된다.

| 화면의 관점 | 정보 기준 | 출력 |
|---|---|---|
| 내피셜 | 사용자가 직접 밝힌 기본 유형, 선택형 현재 상태 질문 | 내 기본 유형과 오늘 스스로 느끼는 성향 |
| 니피셜 (친구) | 사용자가 초대한 친구/가족의 실제 응답 | 친구가 느끼는 행동 양식과 본인 관점의 공통점·차이 |
| 니피셜 (AI 운세) | 기준 유형에 당일 전통 운세 신호를 연결한 가상의 일일 모드 | 그날 즐겨볼 성향 테마와 행동 조언 |
| 나의 종합 운세 | 동의된 출생 데이터, 모드, 타로, 선택한 사진 도감 주제, 꿈, 관계 | 개인화된 종합 메시지와 개별 근거의 상세보기 |

친구가 참여하지 않은 경우 친구 평가 상태는 `not_collected`로 유지한다. AI가 만들어낸 외부 평가에는 AI 운세 관점이라는 전용 출처와 표시를 둔다.

### 3.2 데일리 3종 세트

| 출처 | 입력 | 당일 데이터 생성 시점 |
|---|---|---|
| 오늘의 띠 운세 | 사용자 띠, 날짜, KASI 기준 간지, 띠 기준 설정 | 조회 날짜에 공용 계산 및 룰 평가 |
| 오늘의 별자리 운세 | 생일 기반 태양궁 또는 상세 출생 차트, 해당 일자의 천체 위치 | 조회 날짜에 공용/개인 트랜싯 계산 |
| 오늘의 타로 | 한 장, 방향(설정에 따름), 사용자가 고르는 추첨 옵션 | 날짜가 바뀐 이후 개인 세션으로 1회 확정 |

세 입력은 실제 또는 전통적 산출물의 서로 다른 맥락을 유지한다. 띠별·별자리 결과에서 구체적 상징과 테마를 연결하고, 타로에서 카드 의미·카드 위치·정방향/역방향을 받는다. 기본 성향은 그대로 유지하고 `daily_mode` 필드의 값과 테마가 날짜에 따라 갱신된다.

각 날짜의 예시는 아래와 같다. 실제 사용자의 운세나 실제 날의 역법 계산을 나타내는 데이터가 아닌 UX 시연용 합성 예시다.

| 항목 | 가상 예시 |
|---|---|
| 기준 유형(내피셜) | ENFP |
| 오늘 스스로 느끼는 모습 | 혼자 정리할 시간이 좀 필요함 |
| 친구 관점 | ESFP (실제 친구 설문이 있다고 가정) |
| 오늘의 띠 | 계획을 정리하고 활동 범위를 조절하는 테마 |
| 오늘의 별자리 | 내면과 휴식에 집중하는 테마 |
| 오늘의 타로 | The Hermit(은둔자), 정방향 |
| 오늘의 변형 모드 | INFJ를 모티브로 한 '차분한 계획형 오늘 모드' |
| 오늘의 행동 | 혼자 집중할 시간을 정하고 중요한 일 두 가지를 정리해 보기 |

이 모드는 일일 관심사·행동 조언의 오락용 표현이다. 당일 성격 검사의 결과라는 주장이 없도록 인터페이스에 표시한다. 사용자가 직접 현재 상태를 다시 평가하면 그 결과는 `daily_self_state`에 저장할 수 있다.

### 3.3 변형 모드 계산 초안

하나는 오락 콘텐츠에서 사용하는 `나의 하루`라는 독자적 네 축이다. 예를 들어 사회적 활동/혼자 충전, 새로운 가능성/구체적 행동, 감정적 교류/논리적 정리, 유연한 탐색/계획 세우기 등을 사용할 수 있다. 전통 상징과 해당 축의 관계는 제품 편집자가 정의한 해석 규칙이다.

각 기본 유형에서 네 축의 부호를 초기값 ±0.3으로 부여하고, 띠/별자리/타로 각각의 승인된 상징 테마에 축별 -1~+1의 편집용 신호값을 갖게 한다. 시작 예시로 각 도메인당 가중치 0.2, 최종 범위 -1~1로 제한한다.

```
daily_axis = clamp(0.3 * base_sign
                 + 0.2 * animal_theme_signal
                 + 0.2 * zodiac_theme_signal
                 + 0.2 * tarot_theme_signal, -1, 1)
```

이 산식의 계수는 과학적 추정값이 아니라 제품 실험의 초기값이다. 각 테마의 기여도와 설명, 관점 차이 및 모드 버전을 저장한다. 0 부근은 '균형'으로 표시하거나, 네 글자 모티브를 표시할 때는 기준 방향을 동점 처리 규칙에 적용한다. 실제 데이터가 없는 출처에는 `missing`과 가용한 출처 수를 표시하고, 해당 점수를 계산한 것처럼 채우지 않는다. 일일 사용자 자기응답 및 친구 응답은 별도 리포트로 함께 비교한다.

손금·관상은 관찰 및 도감 맥락을 종합 리포트에 연결한다. 사진에서 인식한 영역이나 사용자가 직접 고른 전통 상징은 제품의 문화적 테마 카드 및 자기성찰 질문에 영향을 줄 수 있다. 얼굴·손의 생김새에서 실제 성격 유형·성향 점수를 추론하거나 친구 관점으로 채우는 방식은 적용하지 않는다.

### 3.4 사용자가 보는 UX 구조

1. 홈 상단에 `내피셜 ENFP`와 `AI가 제안한 오늘의 모드 INFJ`를 나란히 표시한다. 친구 평가가 존재하면 실제 친구 관점을 추가한다.
2. 아래에는 띠·별자리·오늘 타로의 세 카드가 있고 각각 오늘의 모드에 사용한 상징적 근거를 표시한다.
3. 종합 운세 화면에서 사주·재정 생활 습관·일·관계·여가 등 사용자가 고른 생활 영역, 토정비결과 궁합을 펼쳐본다.
4. 선택적으로 자신의 손바닥 촬영, 전통 관상 도감 선택, 꿈 기록을 종합 결과에 추가한다.
5. 사용자가 선택한 문구와 가상 유형 모티브만으로 공유 카드를 만들고 원본 출생정보·사진·꿈·친구 응답은 비공개로 둔다.

MVP의 독자적인 핵심 UX는 11개 상세 서비스와 동시에, 사용자가 첫 화면에서 오늘의 비교 결과·근거 세 가지를 바로 확인할 수 있는 것이다.

## 4. 통합 운세 온톨로지

### 4.1 왜 온톨로지가 필요한가

온톨로지는 데이터가 어떤 종류인지, 개념 간 관계가 무엇인지, 관계가 어느 전통의 어떤 판본·규칙에서 나왔는지를 기계가 조회할 수 있게 정의하는 지식 구조다. 예를 들어 은둔자 타로의 문화적 테마, 사주에서 정리한 하루의 명리 해석, 사용자가 직접 입력한 휴식 선호는 서로 다른 출처로 같은 `reflection` 주제와 연결될 수 있다.

상호 연관은 `symbolically_suggests`, `observed_by`, `self_reported`, `calculated_from`, `derived_by_rule` 등 관계를 쓴다. 이렇게 하면 지식 그래프에서 세 체계가 서로 같은 과학적 특성을 측정하는 것처럼 오인하거나 경계값·관법이 다른 결과를 잘못 합치는 일을 줄일 수 있다.

```mermaid
graph TD
    P[Person Profile] -->|provided by user| B[Birth Event]
    P -->|self reported| T[Baseline Type]
    P -->|observed by| F[Peer Report]
    B -->|calculated from| C[Saju Chart]
    B --> Z[Zodiac Chart]
    B --> A[Animal Sign]
    C --> D[Day Context]
    Z --> D
    A --> D
    P --> R[Daily Tarot Session]
    P --> V[Optional Photo/Guide Observation]
    D --> K[Symbolic Assertions]
    R --> K
    V --> K
    K --> H[Life Themes]
    T --> M[Daily Mode]
    H --> M
    F --> S[Comparison Report]
    M --> S
    H --> S
    W[Source / License / Rule Version] --> K
    W --> C
    S --> X[Web / MCP / API]
```

### 4.2 추천 클래스와 관계

| 클래스 | 핵심 인스턴스 및 역할 |
|---|---|
| `PersonProfile` | 비공개 사용자별 식별자, 동의, 선택 입력을 가진 프로필 |
| `BirthEvent` | 입력한 양/음력, 윤달, 시각, 시간대·도시, 정확도 |
| `SelfAssessment`, `PeerAssessment` | 자기 성향, 선택형 문항, 타인의 직접 응답과 상대 관계, 버전 |
| `SajuChart`, `Pillar`, `Stem`, `Branch`, `Element`, `TenGod` | 사주 원국과 명리 기초 데이터 |
| `AstrologyChart`, `ZodiacSign`, `Planet`, `House`, `Aspect` | 서양 점성술 계산 상태 및 기호 |
| `AnimalZodiac` | 띠, 기간 경계, 관련 날짜·간지 |
| `TojeongHexagram`, `FortuneMonth` | 괘, 문헌 판본, 월별 풀이 |
| `TarotCard`, `TarotSpread`, `Draw`, `Orientation` | 카드 원전, 추첨 세션, 위치·방향 |
| `DreamSymbol`, `DreamEvent`, `Emotion` | 꿈에서 사용자 원문/확인한 상징과 감정 |
| `PalmObservation`, `FaceGuideSelection` | 실제 관찰 가능한 손금 선 위치, 사용자 선택 도감 항목 |
| `DailyContext`, `DailyMode` | 날짜/시간대, 설명의 유효 일시, 당일 편집된 모드 |
| `Theme`, `LifeArea`, `ReflectionPrompt` | 각 전통을 검색 가능한 공통 관심 영역과 질문으로 연결 |
| `CompatibilityReading` | 양쪽 프로필의 동의 범위, 전통별 관계 및 생활 질문 |
| `Source`, `Rule`, `Assertion`, `Reading` | 출처·저작권·계산 정책·유효 기간·검수 및 생성 근거 |

대표적인 관계는 `has_element`, `has_pillar`, `drawn_on`, `observed_by`, `self_reported_type`, `symbolically_suggests`, `mapped_to_theme`, `has_evidence`, `valid_during`, `derived_by_rule`, `supports_reflection`, `has_source`, `version_of`이다.

예를 들어 `TheHermit`의 전통 문화 키워드가 `inner_reflection`과 연결되고, 그 테마가 `rest_and_focus` 질문으로 이어지는 관계를 저장한다. 사용자 성향을 직접 그 카드의 속성으로 치환하는 규칙은 생성하지 않는다.

### 4.3 사실·보고·문화적 상징의 타입

| 증거 종류 | 예 | 신뢰도의 의미 |
|---|---|---|
| `provided_fact` | 사용자가 입력한 출생 날짜 | 제공 여부와 입력 정확도 |
| `computed_fact` | 특정 역법에서 계산된 간지 및 별자리 | 기준 알고리즘·오차·정책의 검증 상태 |
| `self_report` | 기존 MBTI 자가 입력, 현재 상태 | 누가 언제 제공했는가 |
| `peer_report` | 친구가 직접 답한 관찰 문항 | 답변 출처, 관계 및 응답 수 |
| `random_draw` | 무작위 추출한 카드 ID와 방향 | 추첨 세션, 중복 방지, 재현 상태 |
| `image_observation` | 손금선 마스크 및 사용자가 확인한 좌표 | 이미지 검출의 신뢰도, 미검출 여부 |
| `cultural_interpretation` | 전통 명리 및 타로의 테마 | 원전·판본·검수·관법·이용권리 |
| `editorial_daily_mode` | 세 가지 운세를 합성한 오늘의 모드 | 편집 규칙 및 기여 근거의 존재 |
| `ai_expression` | AI가 요약한 조언과 질문 | 인용된 근거·생성 버전 검증 |

전체 그래프에서 하나의 운명 적중 확률은 정의하지 않는다. 검증 가능한 계산 정확도, 사진 검출 신뢰도, 사용자가 직접 제공한 정보의 유효성을 각각 저장한다.

### 4.4 표준 및 기술 스택

- JSON Schema / Zod: 실제 API·DB 입력 출력 스키마를 검사한다.
- JSON-LD: 웹·API·데이터셋 배포용 다국어 시맨틱 구조. [W3C JSON-LD](https://www.w3.org/TR/json-ld11/)
- RDF/OWL: 관계와 클래스, 타입, 도메인과 범위, 제약의 개념 모델. [W3C OWL 2](https://www.w3.org/TR/owl2-quick-reference/)
- SKOS: 한국어·한자·영어·일어 동의어, 계층형 테마·상징·문화별 용어. [W3C SKOS](https://www.w3.org/TR/skos-reference/)
- PROV-O: 원본, 가공 활동, 가공 주체, 계산 정책, 버전 이력. [W3C PROV-O](https://www.w3.org/TR/prov-o/)
- SHACL: 그래프 필드의 필수값, 자료형, 관계 규칙 검증. [W3C SHACL](https://www.w3.org/TR/shacl/)
- PostgreSQL + pgvector: 개인화 서비스, 검색, 승인 상태·버전·권리 필터. 초기에는 SQLite와 JSONL, 공개 지식 그래프는 JSON-LD/RDF 파일 형태로 개발할 수 있다. SPARQL 질의가 필요해질 때 Jena/RDF4J 같은 로컬 triple store 또는 별도 그래프 계층을 검토한다.

## 5. 자체 데이터셋의 레이어와 가공 방법

### 5.1 구축할 데이터 영역

| 레이어 | 보존되는 내용 | 운영 목적 |
|---|---|---|
| 공개 원천 | KASI, 고전, 승인된 자료, 공개 데이터 행, 판본과 권리 | 원본 추적과 재검증 |
| 표준 개념 사전 | 11개 분야의 엔티티, 별칭, 각 규칙·관계, 문화적 테마 | 의미 검색과 일관된 용어 |
| 전통별 계산 룰 | 코드·계산표·관법 버전·테스트 케이스 | 정확한 사주·띠·별자리·토정·타로 산출 |
| 체계 간 연결 | 사람이 검수한 상징→테마, 테마→질문·생활영역 연결 | Daily MBTI와 종합 사용자의 결과 |
| 한국어 읽기 데이터 | 특정 입력/근거→올바른 JSON 응답·한국어 해석 | 한국어 AI 생성·평가 |
| 개인 프로필 및 날짜별 결과 | 실제 입력과 결과, 동의, 증거, 이력, 보유기간 | 사용자용 개인화 서비스 |

공개 가능한 기초 지식셋과 합성 QA 데이터셋을 별도 배포 대상으로 두고, 실제 개인 프로필 및 사진·꿈·친구 응답은 해당 이용자의 비공개 공간에서 처리한다. 원본 출처가 CC BY-NC·NC·ND·unknown인 경우 실제 의도한 상업적 이용 및 편집·재배포 권한을 확인한 자료만 사용한다.

### 5.2 이전 조사 및 이번 추가 발견 자료

| 출처 | 이용 우선순위 및 목적 |
|---|---|
| [KASI 음양력](https://www.data.go.kr/data/15012679/openapi.do) · [manseryeok](https://github.com/yhj1024/manseryeok) | 한국 만세력 기준 및 결정론적 계산 검증 |
| [Nemotron-Personas-Korea-Saju](https://huggingface.co/datasets/rayraykim/Nemotron-Personas-Korea-Saju) | 카드상 합성 출생·사주 약 100만 행, CC BY 4.0 표시. 목적 제한과 원천·원국 재검증 후 부분 채택 |
| [maremo2/saju-calendar-data](https://huggingface.co/datasets/maremo2/saju-calendar-data) | 일자 범위 데이터 및 계산 교차 평가 |
| [YEJI 한국어 운세](https://huggingface.co/datasets/tellang/yeji-fortune-telling-ko-v9) | 약 31.6K 행, NC 자료. 상용 원천 편입은 권리 확인 필요 |
| [MonsterPPPPP/BaZi2500](https://huggingface.co/datasets/MonsterPPPPP/BaZi2500) | 중국 전통명리 지식·규칙 벤치마크, CC BY-NC 4.0. 상용 데이터나 평가 배포 편입 전 권한 확인 |
| [tarostarot](https://huggingface.co/datasets/tarostarot/tarot-card-data) | CC BY 4.0 표기의 78장·정역 의미 데이터. 카드별 권리·출처 확인 |
| [Semantic Tarot Library](https://github.com/hexWitches/semantic-tarot-library) | 타로 역사·카드 그래프 구조 참고, 스키마 및 원천 라이선스 확인 |
| [OxiEphemeris RDF](https://docs.rs/crate/oxiephemeris-rdf/latest) | 천문 위치를 RDF와 PROV-O에 연결하는 설계 참고 |
| [IPIP](https://ipip.ori.org/) | 공개 성향 문항 및 척도로 실제 자기응답 기능 구현 |
| [MbtiBench](https://github.com/Personality-NLP/MbtiBench) | 성향 유형 언어자료 및 평가 설계 연구, 카드의 윤리 지침 및 원천·용도 검토. 사람 성향 추측과 모델 학습은 별도 판단 |
| [AI-Hub 감성 대화 말뭉치](https://aihub.or.kr/aihubdata/data/view.do?aihubDataSe=data&currMenu=115&dataSetSn=86&topMenu=) | 한국어 대화 문체와 감정·맥락 평가 후보. 접근 조건과 개인정보 처리 권한 확인 |
| [molpass/mcp-tojeong](https://github.com/molpass/mcp-tojeong) | 144괘·월별 운세 계산, 전통 해석문 원천 권리 별도 확인 |

### 5.3 목표 규모와 데이터 정규화

| 데이터셋 | 초기 목표(설계값) |
|---|---:|
| 도메인 개념·코드 | 1,000~2,500개 |
| 도메인 전통 규칙 | 1,000~3,000개 |
| 공통 테마 | 100~200개 |
| 체계 간 상징적 매핑 | 1,000~3,000개 |
| 명리/일일 기준 날짜 데이터 | 201년 약 73,414일, 24절기 4,824개 |
| 타로 데이터 | 78장, 방향별 156 의미 |
| 토정비결 데이터 | 144괘, 총운·월별 해석 1,872개 |
| 독자 한국어 QA 학습/검수 예제 | 5,000~20,000개 |
| 합성 프로필·도메인 조합 평가 데이터 | 1,000~5,000개 |

조합의 수를 단순 곱셈으로 보면 기준 유형 16 × 띠 12 × 별자리 12 × 타로 78 × 정·역 2 = 하루 **359,424개**다. 연 365일에는 131,189,760 조합에 달한다. 여기에는 실제 가능한 조합의 상관관계와 출생정보, 상세 원국, 사용자 응답, 사진, 꿈, 궁합 등 추가 조건이 반영되지 않았다.

모든 조합의 텍스트를 미리 만들어 저장할 필요가 없다. 기본 엔티티와 날짜별 결과, 검수된 관계 규칙을 개별 레코드로 저장하고, 조회 시 실제 가능한 조합을 계산·캐시한다. 이 방식은 새로운 별자리 정책이나 타로 문장이 추가되어도 관계 테이블의 버전만 갱신하여 기존 모든 가능한 조합에 적용할 수 있다.

### 5.4 가공 흐름과 권리

1. 원본·라이선스·원본 작성자·판본·날짜·허용 목적을 등록한다.
2. 승인된 공공데이터와 고전에서 규칙 및 의미를 추출하고, 새로운 한국어 설명을 집필한다.
3. 각각 좁은 개념 ID를 만든다. 예를 들면 `tarot.rws.hermit`, `saju.element.wood`, `astro.zodiac.virgo` 등이다.
4. 실제 계산 결과와 사람이 검수한 전통 의미를 구조화한 관계를 등록한다. 체계 간 연결은 독자의 성찰을 위한 상징적인 맥락으로 표시한다.
5. UTF-8 JSONL/Parquet, JSON-LD/Turtle/JSON Schema, 근거 인벤토리, 테스트 원장을 release version으로 만든다.
6. 출처 및 용도별 배포 필터를 적용하고 SHACL/JSON Schema, 데이터 완전성, 계산 회귀, 근거 사실 보존을 평가한다.
7. 신규 사용자 리포트는 계산·검색으로 만든다. 개인 데이터는 동의된 목적에 한하여 보관하고 모델 학습은 기본적으로 사용하지 않는다. 권한이 확보된 독자 합성 예제 및 허용 데이터로 먼저 평가한다.

### 5.5 구조화된 Assertion 예시

```json
{
  "assertion_id": "map.tarot.hermit.reflection.v1",
  "subject_id": "tarot.rws.hermit",
  "predicate": "symbolically_suggests",
  "object_id": "theme.inner_reflection",
  "tradition_id": "rws",
  "evidence_kind": "cultural_interpretation",
  "provenance": {
    "source_ids": ["source.rws.waite"],
    "rule_version": "1.0.0",
    "mapping_review_status": "example_pending_review"
  }
}
```

위 JSON은 실제 검수 전인 설계 예시다. 지식셋에는 원전 판본의 장·절·페이지와 작성권, 해당 매핑의 승인자·승인 일자 및 이용 범위를 기록한다.

## 6. 사람의 기본정보 한 번 입력으로 가능한 범위

| 정보 | 입력만으로 제공할 수 있는 기능 |
|---|---|
| 생년월일 및 음력/양력 여부 | 사주(시간 미상 시 일부), 띠·별자리, 토정비결, 오늘의 날짜별 운세 |
| 출생시각, 출생도시, 시간대 | 완전한 원국, 선택 관법의 대운·상세 점성술·상승궁·해석 |
| 직접 제공한 기본 성향 유형 또는 응답 | 기준 유형, Daily Mode, 성향에 맞춘 종합 해석 |
| 사용자 타로 추첨 | 해당 날짜의 타로 카드와 문화적 의미·종합 모드 반영 |
| 본인의 손금 사진 및 도감 선택 | 사진 기반 손금선 표시와 전통 의미·문화 테마 |
| 얼굴 사진(선택) | 촬영 품질 안내 및 얼굴 영역의 전통 도감 조회 |
| 꿈 설명 | 꿈의 상징, 감정, 민속 및 자기성찰 해석 |
| 상대방의 동의된 입력 | 두 프로필의 사주·점성술 및 자가 성향 관점의 궁합 |
| 친구의 직접 관찰 응답 | 니피셜 비교 |

따라서 최소한 생일과 날짜만 입력해도 계산 가능한 전체 항목을 한 번에 반환할 수 있다. 사용자 유형이나 사진, 꿈, 상대의 데이터가 없는 항목은 `needs_input`, 사주 생시 일부는 `partial` 등으로 반환해 향후 추가할 수 있다. 모든 사용자에게 실제 타입·친구 의견·손금·관상·꿈을 임의 생성하지 않는다.

### 통합 리포트 JSON 설계 예시

```json
{
  "schema_version": "0.1-draft",
  "profile_ref": "synthetic-demo-only",
  "date": "2026-12-18",
  "timezone": "Asia/Seoul",
  "baseline": {
    "type": "ENFP",
    "evidence_kind": "self_report"
  },
  "perspectives": {
    "self": {"status": "available", "type": "ENFP"},
    "peer": {"status": "not_collected"},
    "daily_fortune_mode": {
      "status": "demo",
      "type_motif": "INFJ",
      "evidence_kind": "editorial_daily_mode",
      "evidence_refs": ["annual_sign_day", "zodiac_day", "tarot_draw"]
    }
  },
  "domains": {
    "saju": {"status": "partial", "missing": ["birth_time"]},
    "tojeong": {"status": "demo"},
    "animal_zodiac": {"status": "demo"},
    "zodiac": {"status": "demo"},
    "tarot": {"status": "demo"},
    "palm": {"status": "needs_input"},
    "face_guide": {"status": "needs_input"},
    "dream": {"status": "needs_input"},
    "compatibility": {"status": "needs_input"}
  },
  "themes": ["inner_reflection", "planning"],
  "summary": "하루의 우선순위를 차분하게 정리해보세요.",
  "versions": {"ontology": "0.1-draft", "daily_mode_policy": "0.1-draft"}
}
```

여기서 `demo`는 시연 데이터 상태를 설명한다. 실제 계산 후에는 각 숫자·규칙·판본·근거 ID와 `computed`/`available` 상태를 반환하도록 한다.

## 7. MCP로 제공하는 구조

MCP는 2026년에도 운세 계산 API를 AI 호스트와 연결하는 실제 사례가 다수 있다. TODAYLUCK의 엔진과 DB를 한 곳에서 유지하고, MCP를 AI 호스트가 사용하는 추가 인터페이스로 개발할 수 있다. 2026-07-28 개정 MCP는 stateless 프로토콜과 요청 처리, 인증 및 확장 체계의 변경을 도입했으므로 사용하는 호스트와 SDK의 버전 호환성을 확인한다. [MCP 공식 발표](https://blog.modelcontextprotocol.io/posts/2026-07-28/) · [TypeScript SDK 문서](https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28)

```mermaid
flowchart LR
    U[사용자] --> WEB[TODAYLUCK 웹]
    U --> HOST[ChatGPT / Claude / 외부 AI]
    HOST --> MCP[TODAYLUCK MCP]
    APP[외부 서비스] --> API[TODAYLUCK API]
    WEB --> CORE[공통 운세 서비스]
    MCP --> CORE
    API --> CORE
    CORE --> ENGINE[계산 엔진]
    CORE --> KG[공개 지식 온톨로지]
    CORE --> P[동의 기반 개인 프로필]
    CORE --> REPORT[근거가 포함된 리포트 JSON]
```

### 7.1 MCP 도구 및 리소스

| MCP Tool | 용도 | 접근 |
|---|---|---|
| `get_public_daily_fortune` | 날짜·띠·별자리별 공용 오늘 운세 | 공개 읽기 |
| `get_fortune_schema` | 개념·결과 구조 및 버전 조회 | 공개 읽기 |
| `search_fortune_knowledge` | 검수된 사주/타로/꿈 등 지식과 근거 검색 | 공개 읽기, 허용 자료 |
| `calculate_birth_profile` | 사용자가 입력한 정보로 계산 가능한 기초 분류 산출 | 임시 또는 사용자 동의 |
| `get_daily_mode` | 기준 성향과 당일 세 운세를 적용한 모드, 근거 ID | 개인 데이터는 권한 확인 |
| `get_complete_reading` | 요청한 날짜·프로필의 전체 운세 또는 특정 도메인 묶음 | 개인 프로필 접근 동의 |
| `get_annual_fortune` | 토정비결·해당 연도와 월별 운세 | 개인 동의 |
| `draw_tarot` | 개인 세션을 명시적으로 생성하여 카드 추첨 | 사용자 요청, 상태 변경 고지 |
| `compare_perspectives` | 내피셜·니피셜 실제 응답 및 당일 AI 모드 | 대상 프로필과 설문 접근 권한 |
| `compare_compatibility` | 양쪽이 동의한 프로필 또는 최소 임시 입력의 궁합 | 양쪽 권한 확인 |
| `interpret_dream` | 제공한 꿈의 상징과 맥락만 처리 | 사용자 요청 및 저장 선택 |
| `export_my_fortune_profile` | 자신이 제공한 데이터·결과 및 출처 ID 내보내기 | 본인 읽기 전용 |

MCP Resources는 인증이 불필요한 공개 온톨로지 스키마, 사용법, 개념 사전, 카드 메타데이터, 계산 정책, 라이선스 인벤토리만 제공하는 구성을 우선한다. 장기적으로 다음 URI 체계를 설계할 수 있다.

- `todayluck://ontology/v1` — 클래스·관계 정의
- `todayluck://knowledge/tarot/rws/hermit` — 승인된 카드 의미 및 근거
- `todayluck://rules/saju/calendar/v1` — 정책 및 자료 기준
- `todayluck://schemas/reading/v1` — 결과 JSON Schema

### 7.2 MCP 호출 사례

예를 들어 사용자가 "내 기본 유형은 ENFP이고 생일은 이미 등록한 정보로, 오늘 내피셜과 니피셜 비교해 줘. 오늘의 띠·별자리·타로 및 전체 운세 알려줘"라고 요청할 경우, AI가 `get_complete_reading`과 `compare_perspectives`를 호출하고, 필요한 카드가 아직 없는 경우 사용자의 요청에 따라 추첨 도구를 실행한다. 결과에는 구조화된 근거 및 입력 여부가 포함되고, 호스트 AI가 자연스러운 한국어로 설명할 수 있다.

개발자에게 한 번의 종합 호출을 제공하는 예시는 다음과 같다.

```json
{
  "tool": "get_complete_reading",
  "arguments": {
    "profile_ref": "authorized_opaque_reference",
    "date": "2026-12-18",
    "timezone": "Asia/Seoul",
    "include": ["saju", "animal_zodiac", "zodiac", "tarot", "tojeong", "daily_mode"],
    "format": "structured",
    "locale": "ko-KR"
  }
}
```

이는 호출 개념을 설명하기 위한 설계이며, 실제 공개 API 계약이나 구현이 아니다. 구현할 때 `inputSchema`/`outputSchema`로 각 필드, 권한, 반환 상태를 검증한다. HTML 기반 공유 UI와 MCP Apps는 필요한 경우 호스트의 공식 지원을 확인한 후 추가한다. [OpenAI custom MCP 안내](https://developers.openai.com/api/docs/guides/custom-mcp-server) · [MCP 서버 구현 문서](https://developers.openai.com/plugins/build/mcp-server)

### 7.3 참조 프로필 접근과 과금 정책

MCP 공개 리소스는 지식 구조만 제공한다. 개인 정보는 인증된 사용자와 그 사용자가 허용한 권한(scope)으로 제한한다. `profile:read`, `reading:read`, `peer:read`, `tarot:draw`, `profile:write` 등 목적별 권한을 설계하고, 친구와 상대방이 직접 제공한 정보의 공개 범위를 따로 검증한다. 공개 지식 그래프에 개인 프로필의 출생·사진·꿈·친구 응답을 포함하지 않는다. 모델 호스트로 데이터가 전송된다는 사실과 전달 범위를 사용자에게 안내한다.

MCP만으로 공개 데이터를 검색하고 코드 계산을 반환할 수 있다. 호스트 AI가 설명을 생성하는 형태를 제공하면 TODAYLUCK 서버에서 별도 LLM 호출 횟수를 최소화할 수 있다. 호스트 AI의 플랜이나 API 이용료는 이용자가 사용하는 서비스 조건에 따른다. 승인된 해석을 선택적으로 자체 모델에서 생성하는 경우에도 정해진 사용량·비용 한도를 별도 승인한 범위에서만 운영한다.

원격 MCP 서버, 공개 도메인, 저장소, 서버 컴퓨팅, 외부 AI API를 실제로 활성화한 상태는 아니다. 로컬 `stdio` 테스트부터 시작하고 외부 호스팅의 비용·무료 한도·자동 갱신 및 초과 조건은 사용자 승인 전에 확인한다. 제3자 MCP 서비스에도 연결하거나 과금 가능 호출을 하지 않았다.

## 8. 차별화 우선순위 및 현실적인 개발 순서

| 단계 | 개발할 범위 | 확인할 성과 |
|---|---|---|
| 1. 인프라 시드 | JSON-LD 클래스·근거 타입·출처 원장, KASI 계산 검증, 12띠·12별자리·78타로 데이터 | 각 근거를 ID로 조회 가능 |
| 2. 일일 기능 MVP | 사용자 기본 유형 입력, 내피셜, 오늘의 띠/별자리/타로 3종, 규칙 기반 Daily Mode 및 공유 카드 | 하루 한 번의 운세 일관성, 설명에 실제 3종 근거 포함 |
| 3. 니피셜 및 종합 프로필 | 친구 참여 설문, 날짜·관점·상태 기록, 11종 데이터 계약, 전체 리포트 | 실제 친구 응답과 AI 편집 모드 출처 구분, 입력 누락 처리 |
| 4. 온톨로지 확장 | 사주 세부 규칙·토정비결·꿈·성향·손금/얼굴 도감·궁합·관련 문헌 | 사용자의 입력 가능 여부에 맞춰 11개 도메인 결과 조회 |
| 5. 로컬 MCP | 5~8개 핵심 읽기 중심 도구, JSON Schema 검증, 공개 지식 리소스, 통합 호출 | 실제 도구 호출·결과 스키마 및 개인화 권한 테스트 |
| 6. 확장 및 공개 운영 | 친구 초대·UI·보안·권리·평가, 외부 호스트 호환성, 비용 승인 후 공개 서버 | 조회 가능한 공개 지식셋, 동의 기반 개인 리포트, 실제 운영에 따른 품질지표 |

MVP 초기 제안은 2~4주 내 로컬 Daily Mode + 3종 세트 + 기본 지식 그래프 프로토타입이며, 전체 11개 도메인·비전 검증까지는 기존 설계서의 10~12주 이상의 기간을 고려한다. 자료 권리 검토, 전통 규칙 검수 및 데이터 수집의 실제 기간에 따라 달라진다.

## 9. 핵심 평가 기준

- 계산형 운세의 정확성: KASI 등 기준과 일치, 날짜 경계·미상 시간 처리.
- 지식 그래프의 완전성: 출처의 유효성, 클래스와 관계 제약, 동일 개념의 키 유일성, 공개 배포 허용 범위 및 버전.
- 일일 모드 일관성: 같은 날짜·입력·카드·규칙 버전은 같은 결과를 반환. 단, 유효한 사용자 응답 변경 및 새 추첨은 명시적으로 버전 기록.
- 3종 근거 보존: 띠·별자리·타로 자체 결과를 AI가 변경하지 않고, 기여를 설명하며 결측을 표시하는지 검증.
- 사용자 관점의 구분: 내피셜 자기보고, 타인의 실제 응답, AI 모드가 각각 출처로 확인되는지 검증.
- 통합 정합성: 11개 결과의 `available/partial/needs_input`을 정확히 반환하고, 문화적 상징과 실제 보고를 다른 타입으로 보존.
- 외부 공개 안전: 권리를 확보한 데이터만 공개하고 MCP 권한·민감 정보 최소화·결과의 PII 노출·API 비용 한도를 검사.
- 가치 지표: 첫 화면 조회율, 일일 재방문, 카드 공유, 사용자의 입력 추가, 읽기 만족도, 종합 MCP 응답 정확성. 운명 적중률이나 사진 기반 성격 예측력을 출시 KPI로 설정하지 않는다.

## 10. 최종 제안

TODAYLUCK을 한국어 중심 개인 운세·성향 콘텐츠 플랫폼이자 근거를 조회할 수 있는 다중 점술 지식 인프라로 발전시킨다. 그 데이터 모델을 기준으로 웹에 내피셜 vs 니피셜, Daily MBTI 모드, 오늘의 3종 세트, 11종 종합 운세를 연결한다. 같은 결과의 기계 판독형 버전을 MCP와 API로 제공하여 소비자 서비스와 개발자용 데이터 공급을 함께 검증한다.

이번 조사는 공개 서비스의 제품 설명, 공식 앱 등록 페이지, GitHub/공개 문서, MCP 제공사의 사이트 및 W3C 자료를 확인한 것이다. 경쟁 서비스의 비공개 데이터 구조 및 내부 정확도·수익, 전체 시장의 미색인 자료, 실제 MCP 호출 결과 등은 확인 범위 밖이다. 새 아이디어를 데이터셋과 기능 설계에 반영했으며, 실제 데이터 수집·엔진 개발·외부 배포 또는 유료 서비스 활성화는 수행하지 않았다.
