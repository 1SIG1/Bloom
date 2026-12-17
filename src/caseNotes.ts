import type { CaseNotes } from './projectTypes'

// Editorial notes based on the existing project records and available local source.
export const caseNotes:Readonly<Record<string,CaseNotes>>={
  helpet:{
    audience:'공부 시간을 기록하면서 복습까지 한 흐름으로 이어가고 싶은 학습자를 위한 데스크톱 도구입니다.',
    technology:[{name:'Gemini',role:'사용자가 허용한 학습 맥락을 바탕으로 대화와 퀴즈를 지원합니다.'}],
    architecture:[{title:'학습 기록',description:'타이머와 과목별 기록으로 현재 흐름을 남깁니다.'},{title:'허용한 맥락',description:'화면 분석과 이미지 전송 동의를 각각 확인합니다.'},{title:'회상과 복습',description:'확인한 학습 원문을 바탕으로 퀴즈와 오답 복습을 제공합니다.'}],
  },
  'ai-developer':{
    technology:[{name:'로지스틱 회귀',role:'입력한 작업 조건에서 합성 데이터 모델이 산출하는 점수를 보여줍니다.'}],
    architecture:[{title:'합성 개발자 데이터',description:'작업 조건과 성공률을 정리합니다.'},{title:'관계 시각화',description:'변수별 그래프와 AI 사용시간 × 수면시간 히트맵을 비교합니다.'},{title:'조건 입력',description:'모델 점수와 표본 정보를 함께 읽을 수 있게 합니다.'}],
  },
  'patch-hub':{audience:'관심 있는 캐릭터나 항목의 변경점을 여러 버전에서 찾아보고 싶은 플레이어를 위한 도구입니다.'},
  'to-morrow':{
    architecture:[{title:'편지 작성',description:'방문자가 편지를 작성하고 봉인합니다.'},{title:'복구 코드',description:'작성자는 코드로 봉인한 편지의 상태를 확인할 수 있습니다.'},{title:'시즌 개봉',description:'공개 조건을 충족한 편지가 시즌별 목록에 표시됩니다.'}],
  },
  omnicontrol:{audience:'Windows에서 키보드로 프로그램을 빠르게 찾아 실행하려는 사용자를 위한 런처입니다.'},
  triangle:{technology:[{name:'합동 조건',role:'SSS·SAS·ASA를 직접 조작하고 AAA·SSA의 반례와 비교합니다.'}]},
  'neon-pulse':{
    technology:[{name:'MediaPipe',role:'카메라 입력에서 손을 추적합니다.'},{name:'Three.js',role:'게임의 3D 장면을 렌더링합니다.'},{name:'React',role:'설정, 화면 전환과 게임 인터페이스를 구성합니다.'}],
    architecture:[{title:'손 추적',description:'웹캠으로 양손의 움직임을 읽습니다.'},{title:'타이밍 판정',description:'입력을 노트의 시간과 위치를 기준으로 비교합니다.'},{title:'플레이 피드백',description:'판정과 점수를 화면에 반영합니다.'}],
  },
  'voice-runner':{technology:[{name:'Phaser',role:'러너 장면과 캐릭터 이동을 구성합니다.'}],architecture:[{title:'발성 입력',description:'서로 다른 모음과 연속 발성을 조작에 사용합니다.'},{title:'게임 동작',description:'입력에 맞춰 점프·부양·대시를 실행합니다.'},{title:'체크포인트',description:'실패한 구간을 다시 시도할 수 있습니다.'}]},
  'daily-signal':{technology:[{name:'CSV',role:'사용자가 제공한 표 데이터를 대시보드에서 분석하는 입력 형식입니다.'}]},
  nexus:{
    audience:'시설 연결과 접근 정책, 장애 복구가 서비스에 미치는 영향을 가상 도시에서 실습하려는 학습자를 위한 프로젝트입니다.',
    technology:[{name:'Three.js · WebGL 2',role:'가상 도시의 시설과 연결 상태를 3D로 보여줍니다.'},{name:'BFS · DFS',role:'연결된 시설의 탐색 순서와 고립된 시설을 시각화합니다.'},{name:'Web Crypto',role:'합성 실습 데이터의 SHA-256 값을 기준값과 비교합니다.'}],
    architecture:[{title:'시설과 연결',description:'도시를 시설과 연결의 그래프로 저장합니다.'},{title:'정책 평가',description:'탐색으로 찾은 경로를 역할과 출발 구역의 접근 조건으로 평가합니다.'},{title:'가상 복구',description:'장애가 생겼을 때 대체 연결과 정상 백업 조건을 비교합니다.'}],
    challenges:[{problem:'시설 간 연결과 정책상 접근 허용은 서로 다른 상태입니다.',investigation:'초기 네트워크 화면의 이벤트 기록에서 경로 없음, 허용, 정책 거부를 각각 확인할 수 있습니다.',solution:'그래프 탐색과 접근 정책 평가를 분리해 경로 상태와 정책 판정을 따로 보여줍니다.'}],
    result:'캠페인, 자유 건설, 연구 모드에서 같은 도시 모델을 다르게 살펴볼 수 있습니다.',
  },
  aegis:{
    technology:[{name:'C# · WPF',role:'Windows 로컬 상태를 읽고 관측 화면을 구성합니다.'},{name:'SQLite',role:'관측 이벤트와 파일 기준선 이력을 보관합니다.'},{name:'SHA-256',role:'등록한 폴더의 파일 상태를 기준선과 비교합니다.'}],
    architecture:[{title:'로컬 관측',description:'시스템과 등록 폴더의 상태를 읽습니다.'},{title:'이벤트·기준선 저장',description:'관측 기록과 비교 기준을 분리해 보관합니다.'},{title:'타임라인',description:'시간과 경로 단서로 관련 기록을 살펴봅니다.'}],
  },
  'christmas-tree':{technology:[{name:'HTML Canvas',role:'트리와 선물의 움직임을 그립니다.'},{name:'JavaScript',role:'회전, 확대, 선물 선택과 메시지 열기를 처리합니다.'}]},
  'yjw-world':{
    technology:[{name:'React · TypeScript',role:'웹 포트폴리오와 월드의 공통 카탈로그와 화면을 구성합니다.'},{name:'Three.js · WebGL',role:'가을 월드와 캐릭터, 카메라를 렌더링합니다.'},{name:'localStorage',role:'스토리 진행과 발견 기록, 그래픽 설정을 브라우저에 저장합니다.'}],
    architecture:[{title:'공통 카탈로그',description:'작품 정보와 공개 URL을 한 데이터 흐름에서 관리합니다.'},{title:'웹과 3D 전시',description:'작품 ID와 물리 전시 슬롯을 분리해 같은 데이터를 읽습니다.'},{title:'탐험 기록',description:'스토리 이벤트와 탐험 일지 상태를 기존 저장 키로 이어갑니다.'}],
    challenges:[{problem:'기존 JW 화면을 보존하면서 웹과 월드에 같은 작품을 연결해야 했습니다.',investigation:'기존 첫 화면은 iframe 안에서 동작했고, 공개 버전과 로컬 카탈로그가 달랐습니다.',attempt:'리브랜딩에서는 기존 iframe의 작품 목록에 공통 카탈로그를 연결했습니다.',solution:'같은 작품 ID로 웹 상세 URL과 월드 목록을 연결하고, 물리 전시 슬롯은 카탈로그 순서와 분리했습니다.'}],
    result:'기존 JW 첫 화면과 13개 프로젝트, 공유 가능한 상세 주소와 가을 월드를 하나의 사이트로 연결했습니다.',
  },
}
