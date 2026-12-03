# 기술 결정
- 2026-11-13: 이름 미정. WebMessenger와 web-messenger는 임시 표시 이름/폴더명이다.
- 프런트엔드는 React/TypeScript/Vite. 서버 선정과 독립적으로 진행 가능한 UI 셸만 만든다.
- Sites 우선 검토 유지. D1/R2는 문서상 지원, 실서비스 검증 전.
- 실시간/독립 이메일 로그인 확인 전 백엔드 최종 선택 보류. 미확인 기능을 임의 구현하지 않음.
- 대안은 Supabase Auth/Postgres/Realtime/Storage. 외부 서비스 적용은 승인 후.
- 공개 배포, 원격 업로드, 서비스 가입은 이번 단계에서 하지 않는다.
- 2026-11-13 추가: Dot 메인 오케스트레이터/다중 Codex/외부 AI API 연결을 후속 확장으로 채택. 연결 가능성은 미검증. 대화/작업/이벤트/권한을 분리하며 AI_ORCHESTRATION.md 참조.
- 2026-11-13: Apple 스타일 채택. PWA 단일 앱 + 세 화면 모드, 자동/수동 선택. 상세 INSTALLATION.md. 외부 인증에 대한 공식 Sites 안내를 발견했으나 런타임 미검증; Supabase 혼합안을 추천 후보로 기록(SITES_FEASIBILITY.md).
- 2026-11-13: 사용자 승인으로 Sites UI + Supabase 백엔드 채택. migrations/0001_supabase_chat.sql과 SDK 연결 구현. 실제 서버 검증은 프로젝트 연결 대기. 전화번호/네이티브 앱은 ROADMAP.md 후속 범위. 배포 산출물은 build/로 변경.

- 2026-11-14: 기존 배포 보류 결정은 이후 사용자 공개 배포 승인으로 대체됨. 무료 Supabase + 공개 Sites로 진행한다. 두 실제 기기의 가입 및 채팅은 사용자 확인 완료. 다음 개선은 기존 RLS를 이용한 상대 프로필 표시다.

- 2026-11-14: 기존 대화는 친구 여부와 별개로 유지하고 신규 방만 수락 필요. 차단은 양방향 전송 금지 및 기존 관계 종료, 이력 보존. 거절/차단 후 24시간 재요청 대기. 검색/요청 제한은 DB의 계정별 고정 창 카운터로 관리.

## 2026-11-14: 대용량과 UI 방향
- 신규 R2 첨부 상한 300MiB, 4MiB 분할 유지. 실제 서비스 경로 검증과 로컬 모의 검증을 구분한다.
- 읽음은 1:1 미확인 인원 숫자, 시간은 말풍선 중앙 방향 하단. 글자 크기는 1%씩 기기별 조절.
- 카카오톡을 참고한 UI 개편 제안은 docs/UI-UX-REVIEW.md. 기존 Apple 계열 색/여백을 유지하며 대화 우선 구조를 권장한다. 전면 개편은 아직 적용하지 않는다.

## 2026-11-14: UI·UX 개선안 실행
- 대화·친구·설정의 정보 구조를 분리하고 실제 창 폭과 visualViewport 높이에 맞춘다. 강제 모드라도 744px 미만은 입력 공간 보호를 위해 1열.
- 초안/고정/입력 환경은 브라우저 단위. 원격 회원·대화·첨부 데이터 구조는 유지한다.
- 미완료 R2 업로드 취소 API만 추가. 전송 완료 원본을 취소로 삭제하지 않는다. 다중 파일은 최대 10개 선택, 순차 전송.
- 별도 창은 사용자의 클릭으로 열고 이름으로 재사용. 작업표시줄 그룹·항상 위 배치는 브라우저/OS 정책에 따른다.
- 수정/삭제·그룹 채팅·AI 연결과 닫힌 기기 배지 동기화는 원래 개선안의 별도 후속 단계이며 이번 UI 개편에 포함하지 않는다.


## 2026-11-14 화면 개편
밝은 디자인, 친구 검색/목록 중심 배치, 상단 요청·차단 관리, 목록 옆 새로 고침 적용. 검색 제한 안내는 제목 옆 버튼과 바깥 클릭/Escape로 닫히는 팝오버. 테마는 설정에서 라이트/다크/시스템 선택하고 저장. 글자 크기는 기존 localStorage 저장 키를 유지하며 재시작 시 복원(사이트 데이터 삭제 시 초기화).

상단 화면 모드는 접근성 이름을 유지한 드롭다운만 표시하며 좌우 설명은 제거.
## 2026-11-14 계정 설정
대화와 친구는 영구 UUID로 유지한다. 프로필 DB가 닉네임/아이디의 원본이며 Auth metadata는 호환을 위해 서버 RPC에서 함께 갱신한다. 이메일과 비밀번호는 Supabase Auth만 관리한다. 복구는 최초 가입 주소가 아닌 현재 인증 주소 기준. 이메일을 잃은 계정의 무인 복구는 제공하지 않는다. 로그인은 계속 이메일 기반이며 ID찾기는 보조 기능이다. 민감한 변경 실계정 테스트는 사용자 입력으로 진행한다.

2026-11-14: 친구 검색 이용 안내 버튼을 정보 아이콘+둥근 보조 버튼으로 정리. 네이티브 회색 테두리 제거, hover/open/focus 및 다크 테마 대응. 안내 팝오버는 제한별 행과 재요청 안내로 구성.
2026-11-14: 계정 버튼은 부드러운 보조 버튼, 파란 저장 버튼, 붉은 차단 버튼으로 역할을 구분한다.
2026-11-14: 앱 설치 이벤트는 단일 InstallGuideHost에서 수신해 상단/설정 중복 설치 프롬프트를 방지. Edge 모바일은 Chrome 재접속을 우선 안내하고 Edge 설치 버튼은 제공하지 않음. 설치 가이드는 모달로 작은 화면에서도 스크롤 가능.
2026-11-14: 초대 링크는 친구 요청 권한의 우회 수단이 아니다. 생성자 수락은 유지하고 자동 친구 추가하지 않는다. 링크는 7일 다중 이용, 필요시 생성자가 폐기. 신규 가입 서버 복원과 기존 로그인 링크 컨텍스트를 함께 사용하며 토큰만으로 계정 접근은 불가.

2026-11-15: 수정/전체 삭제는 작성자 24시간(나와의 대화 제외), 숨김/중요는 계정별. 전달 파일은 기존 원본과 만료일 재사용. 게시판 첨부는 대화 파일에서 선택하며 게시글 삭제 시 원본 파일을 삭제하지 않음. 검색어가 있을 때만 우측 × 표시.

2026-11-15: 공유 수신은 전송 확정 전 기기 임시 저장만 사용. 원본 파일 외부 공유는 인증된 다운로드 후 파일 바이트로 전달하며 내부 인증 URL은 노출하지 않음. 수신 파일은 기존 R2 업로드·30일 보관 정책 재사용. 실패 시 같은 계정·대화·UUID를 유지하고, 완료/취소 또는 24시간 만료 후 저장소 접근 시 임시 자료 정리. 외부 앱별 공유 한도는 300MB 대화 첨부 한도와 별도.


## 2026-11-15 — 협업 공간과 자료 보존
- 일반 대화는 독립 유지. 공간은 기존 팀 권한 모델에 연결된 방 1개와 공간 메타데이터로 구성한다.
- 대화 탭은 공간 채팅의 동일 방을 모아 보는 진입점이다. 채팅·읽음·알림 원본을 복제하지 않는다.
- 새 공간 자료는 공간 소유. 관리자 관리권, 작성자 편집, 다른 참여자 보기/댓글이 기본이며 관리자가 전체 편집을 허용할 수 있다.
- 신규 참여자는 현재 공간 자료를 보되 과거 수정 이력은 첫 접근 이후로 제한한다. 일반 공유 원본은 기존 대화 참여 시점 공개 범위를 유지한다.
- 개인 자료를 공유할 때 공간에 독립 복사가 권장 기본이며 원본 연결 공유는 명시적 선택이다.
- 일정, 노트, 댓글, 수정 이력, 휴지통에는 만료 일자나 정리 작업을 만들지 않는다. 기존 파일 만료 정책은 변경하지 않는다.

## 2026-11-16 Page editor and brand
- Keep internal note identifiers for backward compatibility; display 페이지 in the interface.
- Slash commands select text, heading, list, checklist, quote, divider, table or link. Six-dot menu offers reorder, duplicate, comment and soft deletion.
- Insert blocks atomically after the selected block and record the final ordering in permanent revision history.
- Keep the existing PWA identity; update icon asset URLs for the approved Mycel M artwork.

## 2026-11-16 Approved icon revision
- Use the newly supplied M artwork unchanged in shape and color; retain original margins while resizing for app assets.

## Page block interactions
- Store column layout in block content so existing permanent snapshots restore it together with content.
- Persist ordering and columns atomically under document revision checks.
- Quote anchors use Unicode code-point offsets and surrounding context; ambiguous or changed text keeps an orphaned quotation instead of attaching to an unrelated sentence.
- This iteration covers block gestures and quote comments; it is not a complete clone of every Notion feature.

## 2026-11-16 — Conversation resources
- Retire the separate space product, keep its database identifiers and original access semantics for legacy content.
- Conversation resources remain in their originating room. My library contains private originals and explicit links; independent copies exclude comments and revision history.
- A Tiptap/ProseMirror document retains legacy block UUIDs and stores rich text alongside readable legacy content. Saves use optimistic revision checks and mutation receipts.
- Apply 0030 before publishing the conversation-resource UI; do not report local database tests as production validation.

- 구독 OAuth와 Responses 요청은 Windows 루프백 Mycel에서 처리한다. Claude 및 Gemini 소비자 CLI 중계는 제공하지 않는다.

- AI Control 첫 단계는 사용자 세션의 workspace_list와 기존 페이지 열람 경로를 사용한다. 휴대폰의 나·대화는 세로 탐색을 유지하고 목록을 같은 제스처로 본문 위에 표시한다.

## 2026-11-22 — 언급과 블록 참조
- 사람/노트 언급 검색 범위는 현재 노트가 게시된 공간을 기준으로 서버에서 검증한다. 하위 노트는 루트의 게시 범위를 상속하며 후보는 읽기 권한이 있는 노트만 제공한다.
- 언급은 ID와 표시 이름을 보관하며 렌더링 시 현재 공간/권한으로 이름을 확인한다. 날짜는 지역 달력 기준 절대 날짜로 저장한다.
- 내부 블록 URL은 클릭 시 읽기 전용 미리보기를 연다. 본문에는 앞 30자의 자동 표시 또는 사용자가 지정한 이름을 사용한다. 원본 위치 이동은 별도 버튼으로 수행한다.
- 이미지의 폭과 좌우/가운데 맞춤은 기존 블록 속성에 보관한다. 원본 파일을 변형하지 않고 가로세로 비율을 유지한다.
## 2026-12-02 task checkbox alignment and editor display
- Task labels occupy the first text line height (1.65em) and center a fixed-size checkbox; multiline content does not center the checkbox across the entire item.
- Existing task items default to checklist (no strike). Explicit todo conversion preserves checked state and rich text while enabling strike-through.
- Creation/modification metadata remains stacked for desktop, tablet and phone. Multi-cell selection has a single range outline.

## 2026-12-03 중첩 블록과 편집 안정성
- 저장 블록의 경계와 UI에서 조작하는 자식 블록의 경계를 구분한다. 자식 ID는 rich JSON에 유지하고 기존 RPC 저장 단위는 유지한다.
- 일반 문단 수준 변경은 blockNest, 인용/콜아웃/토글 안으로 이동은 해당 컨테이너의 자식으로 표현한다.
- 전체 문서 변경은 기존 활성 블록과 스크롤을 복원하며 자동 하단 이동을 요청하지 않는다.
- 수학식은 LaTeX 문자열을 저장하고 KaTeX trust=false로 표시한다. 도움말은 데스크톱 옆, 좁은 화면 아래에 둔다.
- 정렬 표의 선택만 바뀌면 DOM을 재생성하지 않는다. 셀 편집기를 포인터 시작에 보존해 클릭 손실을 방지한다.

## 2026-12-03 모바일 체크박스 정렬 재수정
- 모바일 공통 label 글자 크기 15px가 본문 20px와 달라 정렬 영역이 24.75px로 줄어들었음. 노트 taskItem label에 충분한 CSS 우선순위로 font-size:inherit를 적용하여 본문 첫 줄 33px 중앙에 맞춤.
- 이전 검증의 label 내부 중앙 확인만으로는 본문 줄 중앙을 검증하지 못했음을 정정함.
