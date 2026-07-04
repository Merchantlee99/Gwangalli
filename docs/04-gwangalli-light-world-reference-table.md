# 밤빛 광안 기준표

이 문서는 코드 구현 문서가 아니다. Claude에게 넘기기 전에 월드 구조,
접근 가능 구역, NPC 배치, 에셋 쪼개기, UI 형태를 직관적으로 맞추기 위한
기준표다.

## 현재 보존 기준 이미지

| 파일 | 용도 | 판정 | 사용 방식 |
| --- | --- | --- | --- |
| `assets/generated/handoff/world-layout-guide.png` | 월드 레이아웃 기준 | 사용 | 구역, 동선, 차단 영역, NPC 위치 기준 |
| `assets/generated/handoff/style-tile-animated.png` | 구현 스타일 기준 | 사용 | 2.5D 애니메이션 웹 월드 톤 기준 |
| `assets/generated/handoff/player-tourist-character-sheet.png` | 플레이어 기준 | 사용 | 남성 관광객 플레이어 캐릭터 기준 |
| `assets/generated/handoff/npc-revised-sheet.png` | NPC 스케일 기준 | 사용 | 세 NPC 성별, 키, 스케일 기준 |
| `assets/generated/handoff/ui-minimal-overlay-sheet.png` | UI 기준 | 사용 | 상단 UI, 대화창, 진행 노드 기준 |
| `assets/generated/handoff/asset-breakdown-sheet.png` | 레이어/에셋 기준 | 사용 | 레이어 분해와 에셋 그룹 기준 |

이전 무드 컨셉, 오버스케일 NPC 시트, 성별이 모호한 플레이어 시트,
Sphere/배달 방향 프롬프트는 삭제했다. 구현 기준으로 남은 이미지는
`assets/generated/handoff/` 아래 파일뿐이다.

## 구현 스타일 기준

현재 컨셉 이미지는 고퀄리티 일러스트에 가깝다. 실제 프론트에서 바로
움직이기에는 너무 현실감이 강하고 디테일이 많다. 새 기준은 아래처럼
낮춘다.

| 항목 | 피해야 할 것 | 기준 |
| --- | --- | --- |
| 배경 | 완성형 시네마틱 일러스트 | 파랄랙스 가능한 단순화 레이어 |
| 캐릭터 | 고해상도 인물 일러스트 | 160px 높이에서도 읽히는 2.5D 스프라이트 |
| 소품 | 3D 렌더처럼 정교한 오브젝트 | 실루엣 우선, 2-3단계 음영 |
| 조명 | 모든 곳이 빛나는 장식 | 구역별 대표색만 명확히 |
| UI | 게임 스킨처럼 큰 글래스 패널 | 장면 위에 얇게 얹히는 최소 조작계 |

공통 프롬프트 기준:

```text
stylized 2.5D animated web-world asset, simplified shapes, clear silhouette,
limited shading, implementation-friendly, separable layers, readable at small
scale, not photorealistic, not cinematic concept art, not high-detail render
```

## 전체 맵 구조

맵은 자유 오픈월드가 아니라 좌우로 활보하는 파노라마다. 사용자는 남성
관광객 아바타로 하단 산책로를 따라 이동한다.

| 구역 | x 범위 | 이름 | 분위기 | 주요 NPC | 주요 색 |
| --- | --- | --- | --- | --- | --- |
| Zone A | 0-30% | 버스킹 계단 | 가까워질수록 노래가 드러나는 따뜻한 시작점 | 윤하린 | 노랑 |
| Zone B | 30-68% | 중앙 전망 데크 | 광안대교, 드론, 바다 반사가 보이는 감상 중심 | 이도겸 | 청록, 분홍 |
| Zone C | 68-100% | 편의점과 오른쪽 난간 | 생활감, 요트, 조용한 마무리 | 최민주 | 노랑, 청록 |

## 출입 가능 / 불가능

| 유형 | 영역 | 설명 |
| --- | --- | --- |
| 출입 가능 | 하단 산책로 전체 | 관광객 아바타가 좌우로 이동하는 주 경로 |
| 출입 가능 | 버스킹 계단 하단 | 윤하린에게 가까워지는 사운드 반경 |
| 출입 가능 | 중앙 전망 데크 | 이도겸 대화, 라이트쇼 감상 중심 |
| 출입 가능 | 편의점 앞 테이블/입구 | 최민주 대화, 생활감 있는 노란빛 |
| 출입 불가능 | 바다 | 배경 및 반사 연출 전용 |
| 출입 불가능 | 요트 | 배경 오브젝트. 클릭 미세 반응 가능, 탑승 불가 |
| 출입 불가능 | 광안대교 | 배경 및 라이트쇼 전용 |
| 출입 불가능 | 하늘/드론 | 라이트쇼 레이어. 조작 대상 아님 |
| 출입 불가능 | 편의점 내부 | 깊은 내부 이동 없음. 입구/창문만 연출 |
| 출입 불가능 | 도시 건물/방파제/암석 | 깊이감 배경 |

## 레이어 기준

| 레이어 | 이름 | 포함 요소 | 움직임 |
| --- | --- | --- | --- |
| L0 | Sky | 밤하늘, 구름, 별 | 아주 느린 패닝 |
| L1 | Drone Lights | 드론 점, 라이트쇼 패턴 | idle 점멸, finale 패턴 |
| L2 | Skyline | 도시 불빛, 먼 건물 | 거의 고정 |
| L3 | Bridge Base | 광안대교 모티브 구조 | 고정 |
| L4 | Bridge Lights | 다리 조명 | finale 시퀀스 |
| L5 | Ocean Base | 어두운 바다 | 느린 파동 |
| L6 | Reflections | 청록/분홍/노랑 반사 | BGM과 느슨하게 동기화 |
| L7 | Yachts | 요트 2-3척 | 매우 느린 좌우 흔들림 |
| L8 | Beach Midground | 모래, 작은 군중 실루엣 | 일부 idle |
| L9 | Walkable Ground | 산책로, 계단, 전망 데크, 편의점 앞 | 캐릭터 이동 기준 |
| L10 | Props | 앰프, 카메라, 벤치, 우산꽂이 등 | 일부 hover/idle |
| L11 | Characters | 남성 플레이어, 윤하린, 이도겸, 최민주 | player idle/walk/interact, NPC idle 2-3프레임 |
| L12 | Foreground | 앞 난간, 식물, 돌담 일부 | 캐릭터 가림용 |
| L13 | UI | 상단 조작, 대화, 핫스팟 | CSS/HTML 권장 |

## NPC 재설정

| NPC | 성별 | 위치 | 역할 | 형태 | 대화 톤 |
| --- | --- | --- | --- | --- | --- |
| 윤하린 | 여성 | Zone A, 버스킹 계단 | 음악과 거리 기반 사운드의 중심 | 기타, 작은 앰프, 열린 기타 케이스, 생수병 | 조용하고 담백함. 가까이 온 관광객에게 짧게 말함 |
| 이도겸 | 남성 | Zone B, 전망 데크 | 사용자의 시선을 잡아주는 사진작가 | 필름카메라, 얇은 재킷, 크로스백, 근처 삼각대 | 관찰형. 설명하지 않고 보는 법을 살짝 나눔 |
| 최민주 | 여성 | Zone C, 편의점 앞 | 현실감과 생활광 담당 | 편의점 조끼/앞치마, 영수증 또는 컵라면 | 현실적이고 짧음. 관광지의 일상감을 줌 |

NPC는 퀘스트 제공자가 아니다. 사용자는 방랑 관광객이고, NPC는 잠깐
마주치는 사람이다. 선택지는 큰 분기를 만들지 않는다. 대화의 온도와
짧은 반응만 바꾼다.

## 캐릭터 성별 / 스케일 기준

캐릭터 기준은 `assets/generated/handoff/player-tourist-character-sheet.png`와
`assets/generated/handoff/npc-revised-sheet.png`를 따른다.

| 캐릭터 | 성별 | 상대 키/스케일 | 구현 기준 |
| --- | --- | --- | --- |
| 플레이어 관광객 | 남성 | 이도겸보다 약간 작거나 비슷함 | 노란 바람막이, 청록 백팩. 사용자 조작 캐릭터 |
| 윤하린 | 여성 | 세 NPC 중 작거나 보통. 이도겸보다 작음 | 버스커가 크게 보이면 안 됨. 기타/마이크가 몸 크기를 키우면 안 됨 |
| 이도겸 | 남성 | 세 NPC 중 가장 큼 | 사진작가. 남성으로 분명히 읽혀야 함 |
| 최민주 | 여성 | 보통 키. 윤하린과 비슷하거나 조금 큼. 이도겸보다 작음 | 편의점 조끼/컵라면. 여성으로 분명히 읽혀야 함 |

스케일 금지사항:

- 버스커 윤하린을 사진작가보다 크게 만들지 않는다.
- 대표 일러스트 컷 크기를 실제 키 기준으로 해석하지 않는다.
- 실제 구현 스프라이트는 같은 지면 기준선 위에서 크기를 맞춘다.
- NPC가 플레이어보다 과하게 커져 보이면 안 된다.
- 성별이 흐려지면 안 된다. 윤하린/최민주는 여성, 이도겸/플레이어는 남성이다.

## NPC 위치 기준

| NPC | x | y | 상호작용 반경 | 사운드/연출 |
| --- | --- | --- | --- | --- |
| 윤하린 | 14% | 62% | x 7-25% | 가까워질수록 busker-far -> mid -> near 레이어가 드러남 |
| 이도겸 | 50% | 58% | x 42-60% | 카메라 셔터, 중앙 전망 대화, 라이트쇼 감상 포인트 |
| 최민주 | 84% | 60% | x 76-94% | 편의점 노란빛, 컵라면 김, 생활 소음 |

## 에셋 분해표

### 배경 레이어

| 파일명 후보 | 용도 | 구현 메모 |
| --- | --- | --- |
| `bg-sky-night.png` | 밤하늘 | 드론 없는 기본 하늘 |
| `bg-drone-idle.png` | 평상시 드론 점 | 작고 멀게, 기체 디테일 금지 |
| `bg-drone-show-01..n.png` | 라이트쇼 패턴 | 분홍/청록 점 패턴 |
| `bg-city-skyline.png` | 먼 도시 | 저채도, 과한 디테일 금지 |
| `bg-bridge-base.png` | 다리 구조 | 실제 광안대교 복제 금지, 모티브만 |
| `bg-bridge-lights.png` | 다리 조명 | finale에서 켜고 끄는 레이어 |
| `bg-ocean-base.png` | 바다 | 어두운 기본 수면 |
| `bg-reflection-teal.png` | 청록 반사 | 바다 위 additive 레이어 |
| `bg-reflection-pink.png` | 분홍 반사 | 라이트쇼 피크 |
| `bg-yachts.png` | 요트 | 배경, 탑승/대화 없음 |
| `bg-beach-midground.png` | 모래/군중 | 작은 실루엣 중심 |

### 지면 / 이동 기준

| 파일명 후보 | 용도 |
| --- | --- |
| `ground-promenade.png` | 주 이동 산책로 |
| `ground-busking-steps.png` | 버스킹 구역 계단 |
| `ground-view-deck.png` | 중앙 전망 데크 |
| `ground-convenience-front.png` | 편의점 앞 접근 구역 |
| `fg-railing-low.png` | 앞쪽 난간, 가림용 |

### NPC 스프라이트

| 파일명 후보 | 용도 |
| --- | --- |
| `npc-yoon-harin-idle-01.png` | 버스커 idle |
| `npc-yoon-harin-play-01.png` | 기타 연주 프레임 |
| `npc-yoon-harin-play-02.png` | 기타 연주 프레임 |
| `npc-lee-dogyeom-idle-01.png` | 남성 사진작가 idle |
| `npc-lee-dogyeom-camera-01.png` | 카메라 드는 프레임 |
| `npc-choi-minju-idle-01.png` | 편의점 알바 idle |
| `npc-choi-minju-cup-01.png` | 컵라면/영수증 프레임 |

### 플레이어 스프라이트

| 파일명 후보 | 용도 |
| --- | --- |
| `player-tourist-idle-back.png` | 3인칭 기본 뒷모습 |
| `player-tourist-idle-front.png` | 정면 idle |
| `player-tourist-walk-left-01.png` | 좌측 이동 프레임 |
| `player-tourist-walk-left-02.png` | 좌측 이동 프레임 |
| `player-tourist-walk-right-01.png` | 우측 이동 프레임 |
| `player-tourist-walk-right-02.png` | 우측 이동 프레임 |
| `player-tourist-interact.png` | Space 상호작용 포즈 |

### 대화 초상

| 파일명 후보 | 용도 |
| --- | --- |
| `portrait-yoon-harin.png` | 대화창 초상 |
| `portrait-lee-dogyeom.png` | 대화창 초상 |
| `portrait-choi-minju.png` | 대화창 초상 |

### 소품

| 파일명 후보 | 위치 | 용도 |
| --- | --- | --- |
| `prop-guitar.png` | Zone A | 버스커 주변 |
| `prop-amp.png` | Zone A | 사운드 발생 지점 |
| `prop-guitar-case.png` | Zone A | 생활감 |
| `prop-mic-stand.png` | Zone A | 버스킹 식별 |
| `prop-camera.png` | Zone B | 이도겸 소품 |
| `prop-tripod.png` | Zone B | 전망 데크 소품 |
| `prop-bench.png` | Zone B | 감상 지점 |
| `prop-convenience-facade.png` | Zone C | 편의점 외관 |
| `prop-umbrella-stand.png` | Zone C | 한국적 일상감 |
| `prop-cup-noodle-steam.png` | Zone C | 작은 애니메이션 |
| `prop-bike.png` | Zone C | 산책로 디테일 |
| `prop-prom-lamp.png` | 전체 | 노란 조명 |
| `prop-railing-switch.png` | 시작 지점 | 첫 입장 액션 |
| `prop-planter.png` | 전체 | foreground depth |

## UI 형태 기준

UI는 이미지 에셋보다 CSS/HTML로 구현한다. 언어 전환과 반응형이 필요하기
때문이다. UI 이미지는 스타일 참고용만 만든다.

### 상단 UI

형태:

```text
좌상단: 밤빛 광안
우상단: ♪ ON   KO
```

규칙:

- 높이 40-48px.
- 배경은 없거나 아주 약한 blur.
- 큰 글래스 박스 금지.
- 테두리/네온 장식 금지.
- 활성 상태는 작은 노란 점이나 밝기 차이만 사용.
- `BGM ON/OFF`는 `♪ ON`, `♪ OFF`처럼 짧게.
- `KO / EN`은 pill 버튼이 아니라 얇은 텍스트 토글.

### 대화 UI

형태:

```text
하단 얇은 반투명 패널
[작은 portrait] 이름
대사 1-2줄
선택지 2개
```

규칙:

- 화면 하단 30% 이하.
- 대화 패널은 장면을 덮지 않는다.
- 배경은 어두운 반투명.
- 선택지는 버튼보다 문장 줄에 가깝게.
- NPC 이름은 작게.
- KO/EN 전환 시 줄바꿈이 깨지지 않아야 함.

### 진행 표시

형태:

```text
작은 빛 노드 3개
윤하린 / 이도겸 / 최민주를 만날 때마다 은은히 켜짐
```

규칙:

- 체크리스트 금지.
- 미션 완료 UI 금지.
- 사용자가 “해야 할 일”보다 “지나온 빛”을 느끼게 한다.

### 핫스팟

형태:

```text
사물 주변의 작은 숨 쉬는 빛
```

규칙:

- 지도 핀처럼 튀는 마커 금지.
- hover 시 빛이 조금 커짐.
- 클릭 가능 오브젝트만 표시.

## UI 상태

| 상태 | UI 형태 |
| --- | --- |
| Loading | 어두운 바다 + 작은 빛 점 + 파도 소리 |
| Intro | 난간 스위치만 강조. 상단 UI 최소 |
| Exploring | 상단 UI + 작은 빛 노드 + 핫스팟 |
| Dialogue | 하단 대화 패널 |
| Lightshow | 상단 UI만 남기고 대화/핫스팟 숨김 |
| Replay | `다시 보기` 작은 텍스트 버튼 |

## 구현하지 말아야 할 것

- 큰 HUD.
- 큰 유리 패널.
- 게임 퀘스트 체크리스트.
- 미션 완료 팝업.
- NPC가 주는 목표/임무.
- 드론 조종 UI.
- 요트 탑승/이동.
- 실제 광안대교를 그대로 복제한 정밀 재현.
- 고해상도 현실풍 캐릭터 일러스트를 그대로 스프라이트처럼 사용.

## Claude에게 전달할 핵심 한 줄

`밤빛 광안`은 퀘스트 게임이 아니라, 관광객이 광안리 밤을 좌우로
거닐며 여성 버스커, 남성 사진작가, 여성 편의점 야간 알바를 잠깐 만나고,
노래와 파도와 빛이 겹쳐지는 라이트쇼를 감상하는 인터랙티브 웹 월드다.
