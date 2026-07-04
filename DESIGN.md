# 밤빛 광안 — Design System

구현 전 계약. 토큰과 규칙은 `assets/generated/handoff/style-tile-animated.png`,
`ui-minimal-overlay-sheet.png`, `world-layout-guide.png`에서 추출했다.
레퍼런스(Abeto Messenger)에서 빌리는 것은 **제품 형태**(풀스크린 캔버스 월드 +
최소 DOM UI, 첫 화면부터 플레이)뿐이며 타이틀 구도·레터링·장식은 빌리지 않는다.

## 0. Asset Pipeline (v2 — final art)

비주얼의 원본은 `assets/generated/horizontal-scroll/`의 최종 에셋이다.
- `01-clean-world-panorama.png`(2172×724)이 **월드 플레이트 그 자체**(3000×1000 design units, 정확히 3:1). 추가 생명감(별 트윙클·다리 펄스·물 셔머·해변 거품·드론 쇼)은 additive 오버레이로만 얹는다.
- `05-runtime-character-scale.png`는 런타임에 컬럼 점유로 자동 슬라이스 + 보더 플러드 키잉(배경 rgb(1,15,37)±3, KEY_TOL 24 — 아웃라인 거리 ~39 실측). 플레이어 뒷모습 = 172u 기준 전역 스케일 하나로 시트의 키 관계(도겸>플레이어>민주>하린)를 보존한다.
- `04-zone-object-sheet.png`의 소품은 오프라인 실측 고정 박스로 슬라이스(그림자 때문에 블롭 감지 금지). 전경(볼라드 체인·램프·화분)과 컵라면에 사용.
- `rewards/`는 리워드 카드 원본(사진·라면). 카드 밖 크롭 없이 3:2 커버로 노출.

## 1. Color Tokens

| Token | Hex | 용도 |
| --- | --- | --- |
| `--ink-deep` | `#070D1E` | 하늘 최상단, 로딩 배경 |
| `--navy-base` | `#0B1220` | 기본 배경, UI 시트 기준색 |
| `--navy-panel` | `#1B2638` | 패널, 스카이라인 건물 |
| `--teal-deep` | `#2D6F73` | 백팩, 깊은 청록 |
| `--teal-bright` | `#4EC9C4` | 다리 조명, 반사, 드론 |
| `--lavender` | `#B9A7E6` | 다리 조명 보조 |
| `--pink` | `#E88AA0` | 라이트쇼 피크, 반사 |
| `--rose` | `#D96C7D` | 보조 분홍 |
| `--gold` | `#FFD166` | 활성 상태, 진행 노드, 생활광 |
| `--lamp-warm` | `#FFC97E` | 가로등, 편의점 창 |
| `--paper` | `#F2F4F7` | 본문 텍스트, 밝은 포인트 |
| `--muted` | `#8B94A7` | 비활성 텍스트 |
| `--outline-ink` | `#0A0F1A` | 캐릭터/소품 외곽선 |

파생: 바다 `#0E1B33→#122642`, 수평선 글로우 `#1E3A52`, 포장 `#1C2436`,
모래 `#2E3A54`, 다리 실루엣 `#26324A`.

## 2. Typography

- 스택: `Pretendard, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif` (외부 폰트 로드 없음 — 오프라인 자립).
- 워드마크 14px / letter-spacing 0.18em / weight 500.
- UI 라벨 12px, 대사 15px/1.6, NPC 이름 12px, 선택지 13.5px, 힌트 12px.
- 큰 디스플레이 타이포는 입장 오버레이 타이틀(28px)만. 손글씨/블록 레터링 금지.

## 3. Spacing / Layout

- 상단 바 높이 **44px**, 배경 없음(위쪽 페이드만), 좌 워드마크 / 우 토글.
- 대화 패널 **화면 하단 30% 이하**, max-width 720px, radius 12, 반투명 `rgba(11,18,32,.72)` + 약한 blur.
- 진행 노드 dot **8px**, 간격 **16px**, 화면 하단 중앙.
- 핫스팟 glow **10px**, 숨쉬는 애니메이션.
- 월드 논리 좌표: 폭 4200 × 높이 1000 (design units). 수평선 y430, 산책로 상단 y780, 캐릭터 지면선 y900.

## 4. Components

- **TopBar**: `밤빛 광안` / `♪ ON·OFF`(활성 시 6px gold dot) / `KO | EN` 얇은 텍스트 토글. 유리 패널·네온 프레임 금지.
- **DialoguePanel**: 56px 초상(캔버스 렌더) + 이름 + 1–2줄 대사(타자 효과, Space 스킵) + 선택지 2줄(버튼 아님 — 문장 줄 + `›`).
- **PromptPill**: NPC 근처 `Space · 대화` 소형 필. 지도 핀/퀘스트 아이콘 금지.
- **LightNodes**: 3개. 만남 순간 은은히 점등(gold), 체크리스트 아님.
- **Hotspot**: 숨쉬는 빛 점. hover 시 살짝 커짐. 클릭 가능 오브젝트만.

## 5. Motion

- 카메라: 플레이어 추적 lerp(≈4/s) + 이동방향 lookahead 40px.
- 걷기: 다리 스윙 ±0.55rad, 팔 역스윙, bob ≈3px. idle 호흡/깜빡임.
- 앰비언트: 별 트윙클, 파도 밴드, 반사 셔머(BGM 저역 연동), 요트 슬로우 밥, 드론 idle 점멸.
- 라이트쇼(3인 조우 후 1회): 드론 wave→heart→ring 24s + 다리 체이스 + 분홍 반사 부스트. `prefers-reduced-motion`이면 진폭 30%.

## 6. Audio Mapping

- `audio/night-loop.mp3` — 메인 BGM, 버퍼 루프. 상한 0.5, 버스커 근접 시 0.55×덕킹.
- `audio/sea-end.mp3` — 윤하린 노래. 거리 게인(1050px→0, 294px→1, smoothstep) + lowpass 800→16kHz (멀면 희미, 가까우면 선명).
- 합성: 파도 노이즈(상시, 아주 작게), 셔터 클릭(이도겸), 점등 차임(난간 스위치).

## 7. Do / Don't

- Do: 작은 UI, 장면 밀도, 같은 지면선 위 캐릭터, 전경 가림, 첫 입력 후 오디오.
- Don't: 큰 HUD/유리 패널, 퀘스트 체크리스트, 완료 팝업, 지도 핀 마커, 행성/배달/편지 소재, Abeto 실루엣·타이틀 구도, 실사 광안대교 복제.
- 캐릭터 불변: 플레이어=남성 관광객(노란 바람막이·청록 백팩), 하린=여성(이도겸보다 작음), 도겸=남성(최장신), 민주=여성(보통, 도겸보다 작음).
