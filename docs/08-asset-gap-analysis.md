# 에셋 부족분 분석

현재 기준일: 2026-07-04

## 결론

현재 `assets/generated/handoff/` 이미지는 방향을 합의하기 위한 기준표로는
쓸 수 있다. 하지만 레퍼런스급 3인칭 웹 월드를 구현하기 위한 실제 에셋
팩으로는 아직 부족하다.

핵심 부족분은 세 가지다.

1. 개별 배치 가능한 투명 PNG/스프라이트가 없다.
2. 물리적 세계를 구성할 전경/중경/후경 레이어와 접지 규칙이 아직 이미지
   단위로 분리되어 있지 않다.
3. 상호작용 상태, 애니메이션 프레임, 사운드 발생 지점, 충돌/출입 경계가
   실제 구현 단위로 정의되지 않았다.

## 현재 이미지별 판정

| 파일 | 현재 역할 | 부족한 점 |
| --- | --- | --- |
| `world-layout-guide.png` | 구역/동선/차단 영역 기준 | 실제 배경 레이어가 아님. 주석과 UI가 포함되어 있어 구현 에셋으로 사용할 수 없음 |
| `asset-breakdown-sheet.png` | 레이어 구조 설명 | 레이어 목록은 좋지만 개별 레이어 PNG, 투명 마스크, 충돌 맵이 없음 |
| `style-tile-animated.png` | 스타일/팔레트/소품 무드 | 소품이 한 장의 샘플로만 있음. 개별 오브젝트, 상태별 변형, 그림자 규칙 없음 |
| `player-tourist-character-sheet.png` | 남성 플레이어 기준 | 스프라이트 아틀라스가 아님. 발 기준점, 충돌 박스, 프레임 크기, 투명 배경 없음 |
| `npc-revised-sheet.png` | NPC 성별/스케일 기준 | NPC별 실제 idle/walk/talk 프레임과 대화 초상이 분리되어 있지 않음 |
| `ui-minimal-overlay-sheet.png` | UI 상태 기준 | 실제 UI 컴포넌트/아이콘 에셋은 아님. 텍스트 렌더링도 기준으로만 봐야 함 |

## 가장 큰 문제

### 1. 기준표와 실제 에셋이 섞여 있다

현재 이미지는 Claude가 방향을 이해하기에는 좋다. 하지만 구현자가 바로
`<img>`로 배치할 수 있는 파일은 거의 없다.

예를 들어 `asset-breakdown-sheet.png`에는 L0-L13이 보이지만, 실제로 필요한
파일은 아래처럼 분리되어야 한다.

- `bg-sky.png`
- `bg-drone-lights-idle.png`
- `bg-city-skyline.png`
- `bg-bridge-base.png`
- `bg-bridge-lights.png`
- `bg-ocean-base.png`
- `bg-ocean-reflection-teal.png`
- `bg-ocean-reflection-pink.png`
- `bg-yachts.png`
- `ground-promenade.png`
- `fg-railing.png`

지금은 이 파일들이 없다.

### 2. 물리적 세계의 접지 기준이 약하다

레퍼런스급으로 보이려면 캐릭터, 소품, 바닥, 전경이 같은 공간 안에 있어야
한다. 현재는 그 기준이 이미지 안에 설명되어 있을 뿐, 구현용 좌표 규칙으로
아직 충분히 쪼개지지 않았다.

필요한 기준:

- 캐릭터 발 위치 baseline.
- NPC별 anchor point.
- 소품별 바닥 접점.
- 전경 오브젝트가 캐릭터를 가리는 z-index 영역.
- 출입 가능 바닥과 출입 불가 바닥의 시각적 경계.
- 산책로 깊이를 보여주는 앞/뒤 경계선.

### 3. 개별 오브젝트의 상태가 없다

현재 소품은 “있으면 좋을 것” 수준으로 보인다. 인터랙티브 웹 월드에서는
상태가 있어야 한다.

예:

- 마이크/앰프: idle, near-audio-active.
- 기타 케이스: closed/open 또는 small glow.
- 카메라/삼각대: idle, shutter flash.
- 컵라면: steam frame 1-3.
- 편의점 간판: normal, warm flicker.
- 드론 라이트: idle dots, show pattern 1-3.
- 바다 반사: calm, lightshow teal, lightshow pink.

### 4. 플레이어/NPC는 기준 시트일 뿐이다

캐릭터 이미지는 성별과 비율을 잡는 데 성공했지만, 실제 구현에는 아래가
부족하다.

- 투명 배경 분리본.
- 동일 크기 프레임.
- 발 위치 기준선.
- shadow blob.
- idle frame 2-3장.
- walk frame 4장 이상.
- interact/talk frame.
- dialogue portrait.
- hover/near 상태 표시와 연결될 anchor.

특히 플레이어는 WASD로 움직이므로 `left/right/back/front` 중 어느 방향을
실제로 쓸지 정해야 한다. 지금 기획은 좌우 파노라마이므로 최소 기준은
`idle-back`, `walk-left`, `walk-right`, `interact-front/side`다.

### 5. UI는 충분히 조용하지만 실제 구현 지침은 더 필요하다

UI 시트의 방향은 맞다. 다만 실제 구현에서 필요한 에셋/상태는 빠져 있다.

필요한 것:

- `music-on`, `music-off` 아이콘.
- KO/EN active/inactive 상태.
- interaction prompt: `Space 대화하기`.
- light node: off/current/visited.
- dialogue panel CSS token.
- portrait frame.
- 선택지 hover/focus 상태.
- 모바일에서 하단 대화창 줄바꿈 기준.

UI는 이미지로 더 만들기보다 CSS/HTML 기준표와 작은 아이콘 세트가 더 유용하다.

## 추가로 만들어야 할 에셋 묶음

### A. 배경 레이어 팩

가장 먼저 필요하다. 이게 없으면 물리적 세계가 성립하지 않는다.

필요 이미지:

- 밤하늘/구름/별
- 먼 도시 스카이라인
- 광안대교 모티브 기본 실루엣
- 광안대교 조명 레이어
- 바다 기본 수면
- 바다 반사 레이어 3종: yellow, teal, pink
- 요트 배경 레이어
- 모래/먼 군중 실루엣
- 산책로 바닥
- 버스킹 계단
- 전망 데크
- 편의점 전면
- 앞 난간/식물/가로등 전경

형식:

- 가능하면 16:9 또는 매우 넓은 파노라마 비율.
- 레이어별 투명 PNG 또는 분리 가능한 플랫 배경.
- 주석/텍스트 없음.
- 반복 가능한 가장자리 또는 카메라 이동 여백 포함.

### B. 지면/충돌 기준 팩

보이는 아트와 별개로 구현자가 이동 가능 영역을 알 수 있어야 한다.

필요 이미지 또는 도표:

- walkable mask.
- blocked mask.
- player path baseline.
- NPC interaction radius overlay.
- z-index/foreground occlusion guide.

이건 예쁜 아트보다 구현용 기준 이미지가 중요하다.

### C. 핵심 소품 팩

우선순위가 높은 소품만 먼저 뽑는다.

Zone A:

- 기타
- 앰프
- 마이크 스탠드
- 열린 기타 케이스
- 작은 스툴/의자
- 버스킹 조명줄

Zone B:

- 필름카메라
- 삼각대
- 전망 망원경
- 벤치
- 난간
- 작은 표지판

Zone C:

- 편의점 외관
- 냉장고/창문 불빛
- 입간판
- 컵라면 김
- 파라솔/테이블
- 자전거
- 화분

공통:

- 가로등
- 낮은 난간
- 플랜터
- 돌/방파제 일부
- 작은 쓰레기통 또는 안내판

### D. 캐릭터 실사용 스프라이트 팩

기준 시트를 실제 구현 가능한 스프라이트로 다시 뽑아야 한다.

플레이어:

- idle-back
- idle-front
- walk-left 1-4
- walk-right 1-4
- interact
- shadow

NPC:

- 윤하린 idle 1-2
- 윤하린 play 1-3
- 이도겸 idle 1-2
- 이도겸 camera 1-2
- 최민주 idle 1-2
- 최민주 cup/receipt 1-2
- 각 NPC shadow
- 각 NPC portrait

### E. 라이트쇼/효과 팩

레퍼런스급 완성도를 좌우하는 부분이다. 정적인 배경만 있으면 약하다.

필요 이미지:

- drone dots idle
- drone pattern wave
- drone pattern bridge
- drone pattern finale
- bridge light strip yellow
- bridge light strip teal
- bridge light strip pink
- ocean shimmer small
- hotspot glow
- interaction ring
- shutter flash
- cup noodle steam frames

## 다음 이미지 생성 우선순위

1. `world-layer-pack`
   - 배경을 실제 레이어로 쪼개는 기준.
   - 가장 중요하다.

2. `walkable-collision-guide`
   - 사용자가 어디를 걸을 수 있는지 구현 기준화.

3. `zone-a-busking-props`
   - 버스커 노래와 직접 연결되므로 첫 상호작용 품질에 중요.

4. `zone-b-viewdeck-props`
   - 사진작가와 중앙 감상 포인트의 밀도를 만든다.

5. `zone-c-convenience-props`
   - 한국적인 생활감을 담당한다.

6. `player-sprite-atlas`
   - WASD 조작 품질에 직접 영향.

7. `npc-sprite-atlas`
   - 대화와 근접 상태 품질에 영향.

8. `lightshow-fx-sheet`
   - 레퍼런스급 완성도와 최종 피크 연출 담당.

9. `ui-icon-state-sheet`
   - BGM, KO/EN, Space prompt, light node 등 실제 UI 상태.

## 지금 만들면 안 되는 것

- 완성형 키아트 한 장.
- 홍보용 랜딩 hero 이미지.
- 고해상도 실사풍 캐릭터.
- 장면 전체를 한 장으로 다시 그린 이미지.
- 텍스트가 박힌 UI 스크린샷 위주의 이미지.

지금 필요한 것은 보기 좋은 그림이 아니라, 프론트에서 분리해 배치하고 움직일
수 있는 작은 에셋 묶음이다.
