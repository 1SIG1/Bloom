import type { Project } from './projectTypes.ts'

export type { Project } from './projectTypes.ts'

export const projects: readonly Project[] = [
  {
    "id": "helpet",
    "title": "Helpet",
    "description": "공부 시간 기록과 복습을 화면 위의 작은 캐릭터와 연결한 AI 데스크톱 학습 도우미입니다. 타이머, 질문, 복습을 한곳에서 이어가도록 구성했습니다.",
    "category": "AI 학습 도구",
    "techStack": [
      "Gemini"
    ],
    "galleryId": "learning",
    "color": "#c4d6bd",
    "links": [],
    "process": {
      "features": "공부 타이머·스톱워치, 과목별 기록, Gemini 대화, 동의 기반 화면 분석, 근거가 있는 퀴즈 생성과 오답 복습을 제공합니다. 펫의 반응과 빠른 도구로 주요 기능에 접근합니다.",
      "challenge": "화면 분석과 AI 기능이 공부를 방해하지 않으면서 동작해야 합니다. 민감한 화면의 전송, 근거가 부족한 퀴즈, AI 연결 실패도 함께 다뤄야 하는 설계 과제였습니다.",
      "solution": "화면 분석과 이미지 전송 동의를 분리하고 제외 프로그램·일시중지를 적용했습니다. 퀴즈는 확인된 학습 원문이 있을 때 생성하며, AI 오류가 발생해도 타이머와 기록은 계속 작동하도록 분리했습니다."
    },
    "legacy": {
      "index": 0,
      "discoveryTitle": "Helpet"
    },
    "slug": "helpet",
    "image": {"src": "/archive/media/helpet.png", "alt": "Helpet 공부 타이머 실제 실행 화면", "kind": "screenshot"},
    "order": 1,
    "categories": [
      "Software Development",
      "Artificial Intelligence"
    ],
    "exhibitSlot": 0,
    "motivation": "공부 시간 기록과 복습을 화면 위의 작은 캐릭터와 연결한 AI 데스크톱 학습 도우미입니다. 타이머, 질문, 복습을 한곳에서 이어가도록 구성했습니다."
  },
  {
    "id": "ai-developer",
    "title": "AI 개발자의 작업 조건 분석",
    "description": "AI를 오래 사용하는 것만으로 작업 성공률을 설명할 수 있는지 질문에서 출발한 데이터 탐구입니다. 공개 합성 개발자 데이터에서 AI 사용·수면·코딩시간·방해 횟수를 함께 살펴봅니다.",
    "category": "데이터 탐구",
    "techStack": [],
    "galleryId": "learning",
    "color": "#cbd6e5",
    "links": [
      {
        "label": "사이트 방문 ↗",
        "href": "https://jw-selected-works.lovejoowon2013.chatgpt.site/projects/ai-developer/index.html",
        "kind": "demo"
      }
    ],
    "process": {
      "features": "변수별 성공률 그래프, AI 사용시간 × 수면시간 히트맵, 관련 요소 비교와 입력 조건에 따른 로지스틱 회귀 모델 점수를 제공합니다.",
      "challenge": "상관관계를 원인으로 해석하거나 모델 점수를 개인의 실제 성공 확률로 받아들이지 않도록 설명해야 합니다. 표본이 적은 구간과 데이터 범위를 벗어난 입력도 구분해야 합니다.",
      "solution": "합성 데이터라는 점과 분석의 한계를 명시하고, 히트맵의 표본 수와 예측 입력에 가까운 관측 수를 함께 표시했습니다. 교차검증 결과와 범위·표본 경고를 제공해 결과의 해석을 돕습니다."
    },
    "legacy": {
      "index": 1,
      "discoveryTitle": "AI 개발자의 작업 조건 분석"
    },
    "slug": "ai-developer",
    "image": {"src": "/archive/media/ai-developer.jpg", "alt": "AI 개발자 탐구 실제 실행 화면", "width": 1366, "height": 768, "kind": "screenshot"},
    "order": 2,
    "categories": [
      "Research",
      "Web Development"
    ],
    "exhibitSlot": 1,
    "motivation": "AI를 오래 사용하는 것만으로 작업 성공률을 설명할 수 있는지 질문에서 출발한 데이터 탐구입니다. 공개 합성 개발자 데이터에서 AI 사용·수면·코딩시간·방해 횟수를 함께 살펴봅니다.",
    "detail": "AI 시대, 개발자의 최적 작업 조건은 무엇인가? 공개 합성 개발자 작업 데이터를 바탕으로 작업 환경과 성공률의 관계를 탐구하는 웹사이트 프로젝트입니다.",
    "features": [
      "AI 사용시간·수면시간·코딩시간·방해 횟수와 작업 성공률의 관계 시각화",
      "AI 사용시간 × 수면시간에 따른 성공률 히트맵",
      "성공과 관련 있는 요소 비교 및 작업 조건에 따른 예상 성공률 탐색",
      "탐구 목적, 분석 결과와 결론을 연결하는 웹 프레젠테이션"
    ]
  },
  {
    "id": "patch-hub",
    "title": "패치 앱",
    "description": "게임마다 흩어진 패치 정보를 모아 관심 있는 캐릭터나 대상의 변경을 빠르게 찾아보고, 두 패치의 차이를 비교할 수 있도록 만든 앱입니다.",
    "category": "게임 정보 도구",
    "techStack": [],
    "galleryId": "learning",
    "color": "#e7c3af",
    "links": [
      {
        "label": "사이트 방문 ↗",
        "href": "https://1sig1.github.io/patch-hub/"
      }
    ],
    "process": {
      "features": "발로란트·리그 오브 레전드 샘플 패치 검색, 대상별 변경 비교, 분류 필터, 공식 원문 연결, 즐겨찾기·읽음 상태와 데이터 캐시를 제공합니다.",
      "challenge": "서로 다른 게임의 패치 정보를 같은 구조로 표현해야 합니다. 특정 패치에 항목이 없다는 사실을 게임에서 삭제되었다는 뜻으로 오해하지 않도록 비교 기준도 명확해야 합니다.",
      "solution": "공통 데이터 모델과 게임별 어댑터를 먼저 구성하고 목록·상세·비교로 확장했습니다. 공개일로 비교 순서를 정하고, 미수록과 실제 삭제를 구분했습니다. 공식 출처와 샘플 표시, 로딩·오류·빈 상태도 함께 제공합니다."
    },
    "legacy": {
      "index": 2,
      "discoveryTitle": "패치 앱"
    },
    "slug": "patch-hub",
    "image": {"src": "/archive/media/patch-hub.jpg", "alt": "Patch Hub 실제 실행 화면", "width": 1366, "height": 768, "kind": "screenshot"},
    "order": 3,
    "categories": [
      "Software Development",
      "Web Development"
    ],
    "exhibitSlot": 2,
    "motivation": "게임마다 흩어진 패치 정보를 모아 관심 있는 캐릭터나 대상의 변경을 빠르게 찾아보고, 두 패치의 차이를 비교할 수 있도록 만든 앱입니다."
  },
  {
    "id": "to-morrow",
    "title": "To:morrow",
    "description": "지금 쓴 편지를 봉인하고 시즌이 열린 뒤 다시 읽는 경험을 만드는 편지 서비스입니다. 작성·봉인·개봉이라는 시간의 흐름을 웹사이트에 담았습니다.",
    "category": "편지 서비스",
    "techStack": [],
    "galleryId": "tools",
    "color": "#e2caad",
    "links": [
      {
        "label": "사이트 방문 ↗",
        "href": "https://to-morrow.tomorrow-joowon.workers.dev/"
      }
    ],
    "process": {
      "features": "편지와 후기 작성, 봉인 후 복구 코드 발급, 코드로 편지 상태 확인과 삭제, 개봉한 공개 편지의 시즌별 열람, 랜덤 읽기와 신고·관리 기능을 구성했습니다.",
      "challenge": "개봉 전 편지가 공개되지 않도록 하고, 작성자 확인과 공개 열람의 권한을 구분해야 합니다. 중복 제출이나 공개 처리 중 삭제처럼 요청이 겹치는 상황에서도 상태가 일관되어야 합니다.",
      "solution": "시즌을 모집·마감·개봉 상태로 구분하고 서버에서 공개 조건과 권한을 검사하도록 설계했습니다. 복구 코드로 작성자의 요청을 확인하고, 제출 재시도와 공개·삭제 처리를 중복 실행에도 일관되게 다루도록 구성했습니다."
    },
    "legacy": {
      "index": 3,
      "discoveryTitle": "To:morrow"
    },
    "slug": "to-morrow",
    "image": {"src": "/archive/media/to-morrow.jpg", "alt": "To:morrow 실제 실행 화면", "width": 1366, "height": 768, "kind": "screenshot"},
    "order": 4,
    "categories": [
      "Web Development"
    ],
    "exhibitSlot": 0,
    "motivation": "지금 쓴 편지를 봉인하고 시즌이 열린 뒤 다시 읽는 경험을 만드는 편지 서비스입니다. 작성·봉인·개봉이라는 시간의 흐름을 웹사이트에 담았습니다."
  },
  {
    "id": "omnicontrol",
    "title": "OmniControl",
    "description": "설치된 프로그램을 찾기 위해 여러 메뉴를 오가는 과정을 줄이고, 단축키로 검색창을 열어 키보드로 실행할 수 있도록 만든 Windows 프로그램 런처입니다.",
    "category": "Windows 런처",
    "techStack": [],
    "galleryId": "tools",
    "color": "#c1d0c4",
    "links": [],
    "process": {
      "features": "전역 단축키, 프로그램 이름 검색, 방향키·Enter·더블클릭 실행, 프로그램 목록 새로고침과 트레이 접근을 지원합니다. 현재 버전은 프로그램 검색과 실행에 집중합니다.",
      "challenge": "검색할 때마다 디스크 전체를 탐색하면 응답이 느려질 수 있습니다. 프로그램 등록 위치가 서로 다르고, 단축키 충돌이나 잘못된 설정도 처리해야 합니다.",
      "solution": "시작 메뉴·App Paths·Windows 앱 목록을 인덱싱하고 이름의 정확·접두·부분·문자 순서 일치로 결과를 정렬했습니다. 단축키 오류를 안내하고 트레이 접근을 유지하며, 손상된 설정은 보존한 채 기본값으로 실행합니다."
    },
    "legacy": {
      "index": 4,
      "discoveryTitle": "OmniControl"
    },
    "slug": "omnicontrol",
    "order": 5,
    "categories": [
      "Software Development"
    ],
    "exhibitSlot": 1,
    "motivation": "설치된 프로그램을 찾기 위해 여러 메뉴를 오가는 과정을 줄이고, 단축키로 검색창을 열어 키보드로 실행할 수 있도록 만든 Windows 프로그램 런처입니다."
  },
  {
    "id": "triangle",
    "title": "삼각형의 합동조건",
    "description": "삼각형의 합동 조건을 외우는 데서 나아가, 변과 각을 바꾸며 조건이 성립하는 이유를 직접 확인하는 수학 탐구 보고서입니다.",
    "category": "인터랙티브 수학",
    "techStack": [],
    "galleryId": "tools",
    "color": "#d3c5e5",
    "links": [
      {
        "label": "사이트 방문 ↗",
        "href": "https://jw-selected-works.lovejoowon2013.chatgpt.site/projects/triangle/index.html#laboratory",
        "kind": "demo"
      }
    ],
    "process": {
      "features": "SSS·SAS·ASA 조건을 직접 조작하고 두 삼각형을 비교합니다. AAA·SSA가 합동을 보장하지 않는 반례와 조건별 설명도 함께 살펴볼 수 있습니다.",
      "challenge": "슬라이더의 수치만 바꾸는 데서 끝나지 않고, 주어진 조건이 삼각형을 하나로 정하는지 그림으로 설명해야 합니다. 삼각형을 만들 수 없는 값과 여러 해가 가능한 상황도 구분해야 합니다.",
      "solution": "변과 각으로 꼭짓점 좌표를 계산해 도형을 다시 그리도록 구성했습니다. 삼각형 부등식과 각의 조건을 검사해 성립하지 않는 입력을 안내하고, 합동 조건과 반례를 모드별로 비교하도록 나눴습니다."
    },
    "legacy": {
      "index": 5,
      "discoveryTitle": "삼각형의 합동조건"
    },
    "slug": "triangle",
    "image": {"src": "/archive/media/triangle.jpg", "alt": "삼각형의 합동조건 실제 실행 화면", "width": 1366, "height": 768, "kind": "screenshot"},
    "order": 6,
    "categories": [
      "Mathematics",
      "Research",
      "Web Development"
    ],
    "exhibitSlot": 2,
    "motivation": "삼각형의 합동 조건을 외우는 데서 나아가, 변과 각을 바꾸며 조건이 성립하는 이유를 직접 확인하는 수학 탐구 보고서입니다.",
    "detail": "변과 각을 직접 조절하며 삼각형의 합동 조건을 탐구하는 인터랙티브 수학 보고서입니다.",
    "features": [
      "SSS·SAS·ASA 조건을 바꾸며 삼각형 비교",
      "AAA·SSA가 합동을 보장하지 않는 반례 탐구"
    ]
  },
  {
    "id": "neon-pulse",
    "title": "리듬게임 · NEON PULSE",
    "description": "손동작과 음악을 연결해 화면 속 광선검을 직접 움직이는 리듬게임을 만들었습니다.",
    "category": "리듬게임",
    "techStack": [
      "MediaPipe",
      "Three.js",
      "React"
    ],
    "galleryId": "games-data",
    "color": "#b9aeff",
    "image": {
      "src": "/archive/media/neon-pulse.webp",
      "alt": "NEON PULSE의 네온 리듬게임 화면",
      "width": 684,
      "height": 876
    },
    "links": [
      {
        "label": "게임 플레이 ↗",
        "href": "https://jw-selected-works.lovejoowon2013.chatgpt.site/projects/neon-pulse/index.html",
        "kind": "demo"
      }
    ],
    "process": {
      "features": "웹캠 양손 추적, 마우스 테스트, 난이도별 노트 판정과 플레이 기록을 제공합니다.",
      "challenge": "손의 움직임을 노트의 시간·색상·방향 판정과 맞추는 것이 핵심 설계 과제였습니다.",
      "solution": "MediaPipe로 손을 추적하고 Three.js로 검과 노트를 그립니다. 쉬움 모드에서는 방향과 속도 조건을 완화했습니다."
    },
    "legacy": {
      "index": 6,
      "discoveryTitle": "리듬게임 · NEON PULSE"
    },
    "slug": "neon-pulse",
    "order": 7,
    "categories": [
      "Game Development",
      "Experiments"
    ],
    "exhibitSlot": 0,
    "motivation": "손동작과 음악을 연결해 화면 속 광선검을 직접 움직이는 리듬게임을 만들었습니다.",
    "detail": "웹캠으로 양손을 추적해 3D 광선검을 움직이고, 음악에 맞춰 다가오는 노트를 베는 리듬게임. 카메라 없이 마우스로도 체험할 수 있어요.",
    "spotlight": "웹캠으로 양손을 추적해 3D 광선검을 움직이고, 음악에 맞춰 다가오는 노트를 베는 리듬게임. 카메라 없이 마우스로도 체험할 수 있어요.",
    "featured": true
  },
  {
    "id": "voice-runner",
    "title": "Voice Runner",
    "description": "목소리를 게임 조작으로 바꿔 발성마다 다른 움직임을 만들었습니다.",
    "category": "음성 조작 게임",
    "techStack": [
      "Phaser"
    ],
    "galleryId": "games-data",
    "color": "#9de5d8",
    "image": {
      "src": "/archive/media/voice-runner.webp",
      "alt": "Voice Runner의 2D 파쿠르 플레이 화면",
      "width": 1158,
      "height": 1000
    },
    "links": [
      {
        "label": "게임 플레이 ↗",
        "href": "https://jw-selected-works.lovejoowon2013.chatgpt.site/projects/voice-runner/index.html",
        "kind": "demo"
      }
    ],
    "process": {
      "features": "여섯 모음과 연속 발성으로 점프·부양·대시 등을 조작하며, 체크포인트에서 다시 시도할 수 있습니다.",
      "challenge": "사람마다 다른 발성을 구분하고, 언제 소리를 내야 하는지 플레이어에게 전달해야 했습니다.",
      "solution": "플레이 전에 모음을 등록하고 브라우저에서 입력을 분류합니다. 미션 앞에서 캐릭터가 대기하고 화면 신호로 발성 시점을 안내합니다."
    },
    "legacy": {
      "index": 7,
      "discoveryTitle": "Voice Runner"
    },
    "slug": "voice-runner",
    "order": 8,
    "categories": [
      "Game Development",
      "Experiments"
    ],
    "exhibitSlot": 1,
    "motivation": "목소리를 게임 조작으로 바꿔 발성마다 다른 움직임을 만들었습니다.",
    "detail": "‘아’로 점프하고 ‘오’로 떠오르는 2D 파쿠르 게임. 목소리를 등록한 뒤, 화면에 나오는 발성 미션으로 장애물을 넘어요.",
    "spotlight": "‘아’로 점프하고 ‘오’로 떠오르는 2D 파쿠르 게임. 목소리를 등록한 뒤, 화면에 나오는 발성 미션으로 장애물을 넘어요.",
    "featured": true
  },
  {
    "id": "daily-signal",
    "title": "Daily Signal",
    "description": "여러 곳에 흩어진 시장·경제·생활 정보를 한 화면에서 살펴볼 수 있도록 만든 대시보드입니다.",
    "category": "데이터 대시보드",
    "techStack": [],
    "galleryId": "games-data",
    "color": "#f3cf8a",
    "image": {
      "src": "/archive/media/daily-signal.webp",
      "alt": "Daily Signal 시장 대시보드의 시장 지표와 가격 차트",
      "width": 2048,
      "height": 1079
    },
    "links": [],
    "process": {
      "features": "시장 차트, 뉴스 원문 링크, 세계 경제 지도, 날씨, 위젯 편집과 CSV 분석 기능을 제공합니다.",
      "challenge": "출처마다 갱신 간격이 다르고, 데이터가 없거나 요청에 실패했을 때도 그 상태를 정확히 알려줘야 했습니다.",
      "solution": "서버에서 출처별 응답을 공통 구조로 정리하고 캐시합니다. 화면에는 출처와 조회 시각을 표시하고 미수신·이전 데이터 상태를 구분합니다."
    },
    "legacy": {
      "index": 8,
      "discoveryTitle": "Daily Signal"
    },
    "slug": "daily-signal",
    "order": 9,
    "categories": [
      "Web Development",
      "Software Development"
    ],
    "exhibitSlot": 2,
    "motivation": "여러 곳에 흩어진 시장·경제·생활 정보를 한 화면에서 살펴볼 수 있도록 만든 대시보드입니다.",
    "detail": "시장 지표, 경제·기술 소식, 세계 경제 지도와 날씨를 한 화면에서 살펴보는 한국어 대시보드. 관심 종목과 위젯으로 나만의 화면을 구성할 수 있어요.",
    "spotlight": "시장 지표, 경제·기술 소식, 세계 경제 지도와 날씨를 한 화면에서 살펴보는 한국어 대시보드. 관심 종목과 위젯으로 나만의 화면을 구성할 수 있어요.",
    "featured": true
  },
  {
    id:'nexus',slug:'nexus',order:10,title:'NEXUS',
    description:'가상 도시를 운영하며 네트워크 연결, 접근 정책, 장애 대응과 복구를 실습하는 3D 시뮬레이션입니다.',
    detail:'메리디언 지구에서 시설을 배치하고 연결을 설계합니다. 같은 초기 조건에서 정책과 백업을 바꿔 가며 가상 도시의 운영 결과를 비교할 수 있습니다.',
    motivation:'네트워크 정책과 장애 복구가 서비스에 어떤 영향을 주는지 도시 운영 상황에서 직접 관찰할 수 있게 구성했습니다.',
    categories:['Cyber Security','Software Development','Education','3D Graphics'],
    developmentStatus:'Prototype',techStack:['JavaScript','Three.js','WebGL 2','Web Crypto','LocalStorage'],
    features:['캠페인, 자유 건설, 연구·실험 모드','BFS·DFS 방문 순서와 고립 시설 시각화','가상 장애와 백업 복구 실습','합성 실습 데이터의 SHA-256 기준값 비교'],
    image:{src:'/media/phase4/nexus-city.webp',alt:'NEXUS 메리디언 지구의 시설과 가상 네트워크 연결',width:1366,height:768,kind:'screenshot'},
    additionalImages:[{src:'/media/phase5/nexus-network.webp',alt:'시설과 링크가 표시된 NEXUS 초기 네트워크 화면',width:1440,height:900,kind:'process',caption:'Phase 2 개발 기록 · 시설 간 경로와 접근 정책 비교'}],
    links:[],relatedIds:['aegis','yjw-world'],featured:true,featuredPriority:1,
    galleryId:'tools',exhibitionArea:'Cyber Security Center',color:'#729eac',
    process:{challenge:'시설 간 경로가 존재해도 정책상 접근이 허용되는지 별도로 판단해야 했습니다.',
      solution:'그래프 탐색과 접근 정책 평가를 분리하고, 동일한 초기 도시에서 정책과 백업의 차이를 비교하도록 구성했습니다.',
      steps:['시설과 연결의 상태 모델 구성','그래프 탐색과 접근 평가 연결','장애·복구 시나리오와 조건 비교 화면 구성']},
  },
  {
    id:'aegis',slug:'aegis',order:11,title:'AEGIS',
    description:'Windows의 프로세스·네트워크 상태와 등록 폴더의 파일 무결성 변화를 한곳에서 살펴보는 데스크톱 도구입니다.',
    detail:'로컬 시스템 관측 정보를 타임라인으로 모으고, 파일의 SHA-256 기준선과 현재 상태를 비교합니다. 이벤트의 시간과 경로 관계를 보여주며 조사에 필요한 맥락을 제공합니다.',
    categories:['Cyber Security','Software Development'],developmentStatus:'In Development',
    techStack:['C#','.NET 8','WPF','SQLite','SHA-256'],links:[],relatedIds:['nexus'],
    features:['프로세스 및 네트워크 상태 조회','등록 폴더의 파일 기준선 생성과 변경 비교','이벤트 타임라인과 관련 이벤트 탐색'],
    galleryId:'tools',exhibitionArea:'Cyber Security Center',color:'#9ba9bf',
    process:{challenge:'파일 접근 실패와 실제 변경은 원인이 다르므로 조사 화면에서도 구분할 필요가 있었습니다.',
      solution:'접근할 수 없는 항목을 미확인 상태로 표시하고, 관측 기록과 기준선 이력을 나누어 보관합니다.'},
  },
  {
    id:'christmas-tree',slug:'christmas-tree',order:12,title:'Christmas Tree',
    description:'트리를 돌려 보며 선물 상자를 열고 메시지를 발견하는 인터랙티브 크리스마스 웹 프로젝트입니다.',
    categories:['Web Development','Interactive Experience','3D Graphics'],developmentStatus:'Prototype',
    techStack:['JavaScript','HTML Canvas','CSS'],links:[],relatedIds:['yjw-world'],
    image:{src:'/media/phase4/christmas-tree.webp',alt:'트리 조명과 선물 상자가 보이는 Christmas Tree의 기본 화면',width:1280,height:720,kind:'screenshot'},
    features:['드래그·키보드 회전과 확대 조작','선물 상자 선택과 메시지 열기','방문 유형에 따른 메시지 구성'],
    galleryId:'games-data',exhibitionArea:'Creative Web Gallery',color:'#8fae99',
  },
  {
    id:'yjw-world',slug:'yjw-world',order:13,title:'BLOOM',
    description:'작품을 웹에서 살펴보고 가을 3D 월드에서 직접 탐험할 수 있는 개발자 포트폴리오입니다.',
    detail:'가을 광장을 중심으로 전시대와 작업실을 돌아볼 수 있습니다. BLOOM 웹 페이지에서 스크롤로 코드를 완성하고 Run을 누르면 월드로 이어집니다.',
    motivation:'작품을 읽는 경험과 공간을 걷는 경험을 하나의 포트폴리오로 연결하고 싶었습니다.',
    categories:['Web Development','3D Graphics','Game Development','Interactive Experience'],
    developmentStatus:'In Development',techStack:['React','TypeScript','Vite','Three.js','WebGL','LocalStorage'],
    image:{src:'/bloom/autumn-world.webp',alt:'캐릭터와 NPC가 있는 BLOOM 가을 중앙 광장',width:1440,height:810,kind:'screenshot'},
    features:['카메라·충돌 처리와 캐릭터 이동','NPC 대화, 스토리 퀘스트, 퍼즐과 아케이드','스크롤 코드 인트로와 Python 실행 연출','프로젝트 검색·상세와 저장 데이터 관리'],
    links:[],relatedIds:['nexus','christmas-tree'],featured:true,featuredPriority:2,
    galleryId:'games-data',exhibitionArea:'Creative Web Gallery',color:'#bca47b',
    process:{steps:['가을 월드에 이동과 상호작용 구현','웹과 월드의 프로젝트 카탈로그 통합','BLOOM 반응형 메인과 낮·밤 테마 적용'],
      challenge:'같은 작품을 웹과 월드에서 열면서 전시 위치와 기존 저장 데이터를 안정적으로 유지해야 했습니다.',
      solution:'공통 카탈로그를 사용하고 작품 ID와 실제 전시 슬롯을 분리했습니다.'},
  }
]

export function projectDiscoveryKey(project:Project){
  return 'project:'+(project.legacy?.discoveryTitle??project.id)
}
