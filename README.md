# 밤빛 광안 / Gwangalli Light World

`밤빛 광안`은 광안리 라이트 월드를 배경으로 한 AI-assisted 웹 프로토타입이다.
사용자는 남성 관광객 캐릭터를 조작해 밤 산책로를 걷고, 세 명의 NPC를
잠깐 만나며, 바다와 음악과 조명이 겹치는 짧은 장면을 경험한다.

처음 목표는 Fable 기반 구현이었다. 다만 현재 이 저장소에 들어 있는 실행
코드는 Fable 프로젝트가 아니라 `index.html`, `css/`, `js/`로 구성된
Canvas/JavaScript 정적 웹 프로토타입이다.

## 실행 방법

이 저장소는 별도 패키지 설치 없이 정적 서버로 실행한다.

```bash
node server.mjs
```

기본 주소는 `http://127.0.0.1:5317`이다.

## 현재 구현된 것

- 첫 화면에서 바로 월드로 진입하는 풀스크린 캔버스 경험.
- 남성 관광객 플레이어 캐릭터.
- 좌우 이동 기반의 3인칭 횡스크롤 파노라마 월드.
- `A/D` 또는 `WASD` 계열 이동 입력, `Space` 대화/스킵.
- NPC 근처 접근 시 작은 상호작용 프롬프트.
- NPC 3명: 여성 버스커 `윤하린`, 남성 사진작가 `이도겸`, 여성 편의점 직원 `최민주`.
- 대화 중 선택지 2개. 선택은 큰 분기가 아니라 짧은 반응 차이만 만든다.
- 사진작가가 찍은 사진 리워드 모달.
- 편의점 컵라면, 현재는 한강 라면 이미지 리워드 모달.
- 상단 `♪ ON/OFF`, `KO / EN` 토글.
- `audio/night-loop.mp3` 메인 BGM.
- `audio/sea-end.mp3` 버스커 노래. 윤하린과 가까울수록 더 선명하게 들리도록 거리 기반 게인/필터를 적용한다.
- 파도 노이즈, 셔터음, 작은 차임은 WebAudio 합성음으로 처리한다.

## 현재 화면 캡처

현재 구현물을 브라우저에서 실행한 뒤 아래 상태를 캡처했다.

- `captures/01-enter-desktop.png`: 데스크톱 입장 화면.
- `captures/02-world-start-desktop.png`: 데스크톱 월드 시작 상태.
- `captures/03-busker-dialogue-desktop.png`: 윤하린 대화.
- `captures/04-photo-reward-desktop.png`: 이도겸 사진 리워드 모달.
- `captures/05-ramen-reward-desktop.png`: 최민주 컵라면 리워드 모달.
- `captures/06-world-mobile.png`: 모바일 폭 월드 상태.

## 제작 기준

레퍼런스는 [Abeto Messenger](https://messenger.abeto.co/)다. 그대로 복제하려는
대상은 아니고, 다음 품질 기준을 잡기 위한 비교점이었다.

- 웹사이트가 아니라 작은 물리적 세계처럼 느껴지는 구조.
- 첫 화면부터 플레이 가능한 3인칭 경험.
- 작은 UI와 적은 텍스트.
- 이동, 사운드, 대화, 조명이 분리되지 않고 한 장면처럼 묶이는 완성도.

따라 하지 않기로 한 것은 Abeto의 행성 구조, 메신저/편지/배달 소재, 캐릭터
실루엣, 타이틀 구도, UI 장식이다.

## 방향 전환 기록

원래 의도는 Messenger 레퍼런스처럼 구 형태의 전체 공간이 이어지는 3D/스피어
월드에 가까웠다. 그러나 ChatGPT/Codex와 논의하는 과정에서 이 의도를 잘못
해석했고, 결과적으로 현재 구현 기준은 좌우로 걷는 횡스크롤 광안리 월드로
기울었다.

이 저장소는 그 전환을 숨기지 않는다. 현재 결과물은 “스피어형 3D 월드의
완성본”이 아니라, `광안리 라이트 월드`라는 새 콘셉트를 횡스크롤 구조로
구현한 프로토타입이다.

## 기준 에셋

기준 에셋은 두 묶음으로 나뉜다.

- `assets/generated/handoff/`: 기획과 스타일 합의를 위한 기준표 이미지.
- `assets/generated/horizontal-scroll/`: 현재 구현이 실제로 참조하는 횡스크롤용 이미지.

현재 런타임에서 직접 쓰는 주요 파일은 다음이다.

- `assets/generated/horizontal-scroll/01-clean-world-panorama.png`
- `assets/generated/horizontal-scroll/04-zone-object-sheet.png`
- `assets/generated/horizontal-scroll/05-runtime-character-scale.png`
- `assets/generated/horizontal-scroll/rewards/reward-photographer-photo.png`
- `assets/generated/horizontal-scroll/rewards/reward-hangang-ramyeon.png`

## 현재 한계

내가 원했던 기준은 생성 에셋 이미지를 보고 캐릭터와 공간을 픽셀 단위에
가깝게, 레퍼런스급 완성도로 구현하는 것이었다. 현재 구현은 그 기준에 아직
도달하지 못했다.

가장 큰 간극은 다음이다.

- 생성 이미지는 대부분 기준표 또는 레퍼런스 시트이고, 투명 PNG 스프라이트
  팩으로 완전히 분리되어 있지 않다.
- 캐릭터는 기준 이미지 그대로의 픽셀 재현이 아니라 Canvas 벡터/슬라이스
  기반으로 재구성되어 있다.
- 원래 원했던 구형 3D 공간감이 아니라 횡스크롤 파노라마 구조다.
- 레퍼런스 사이트의 물리적 세계감, 사운드 밀도, 인터랙션 완성도에는 아직
  차이가 있다.

## 협업 및 시도 기록

이 프로젝트는 Codex/ChatGPT와 여러 차례 기획 방향을 조정하면서 진행했다.
중간에 내가 의도한 스피어형 구조와 다르게 횡스크롤 구현으로 흐른 지점이
있었고, 그 후 광안리 라이트 월드 기준으로 다시 정리했다. Claude에는 약
5회 정도 구현/수정 요청을 보낸 것으로 기록한다.

## 공개 전 검수

공개 저장소 기준으로 다음을 정리했다.

- `.env`, API key, token, secret, credential류 파일 없음.
- `.DS_Store` 제거.
- 로컬 실행 설정 `.claude/` 제거.
- 루트의 중복 MP3 제거. 실제 공개 음원은 `audio/` 아래 두 파일만 유지.
- 외부 레퍼런스 사이트 캡처 이미지는 공개 저장소에 포함하지 않음. 레퍼런스는
  URL과 분석 노트로만 남긴다.

## 문서

- [디자인 시스템](DESIGN.md)
- [광안리 라이트 월드 기준표](docs/04-gwangalli-light-world-reference-table.md)
- [Claude 최종 구현 지시안](docs/05-claude-final-implementation-prompt.md)
- [일관성 검토](docs/06-consistency-audit.md)
- [Claude 원샷 빌드 프롬프트](docs/07-claude-one-shot-build-prompt.md)
- [에셋 부족분 분석](docs/08-asset-gap-analysis.md)
- [Messenger 레퍼런스 노트](references/lazyweb/messenger-reference-notes.md)

## 라이선스 / 주의

이 저장소의 생성 이미지와 음원은 프로젝트 제작 과정의 산출물로 포함했다.
외부 레퍼런스 사이트의 캡처는 권리 문제를 피하기 위해 공개 저장소에 포함하지
않는다. 실제 배포용 서비스로 전환하려면 에셋/음원의 사용권을 다시 한 번
확인해야 한다.
