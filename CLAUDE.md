# 문서 작성 컨벤션

> 문서는 **ASCII 표기**로 통일한다. 근거: 비-ASCII 기호는 `grep`/diff/검색을 깨고 입력이 번거롭다. 비-ASCII는 **다이어그램 프레임 박스만** 예외.

## 표기 SSOT

| 용도 | 표기 | 금지(비-ASCII) |
|------|------|----------------|
| 섹션 참조 | `S<N>.<M>` (예: `S2.4.1`) | `§` |
| 나열 구분 | `,` 또는 `/` | `·` |
| 흐름/전이 | `->` `<-` `<->` | `→ ← ↔ ⇄ ▶ ◀ ▼ ▲` |
| 논리·부등 | `!= >= <= in x` `forall exists {} subset-of contains` | `≠ ≥ ≤ ∈ × ∀ ∃ ∅ ⊂ ⊃ ⊄ Σ` |
| 직교/독립 | `/` | `⊥` |
| 강조/체크 마커 | `*` `[X]` `[v]` `[x]` `(!)` `(a)` `(1)` | `★ ▣ ※ ❌ ✓ ✗ ⚠ ⓐ ①` |
| 대시 | `-` (또는 ` - `) | `— – −` |

예외: 다이어그램 프레임 박스(`─ ═ │ █ ┌ ┐ └ ┘ ├ ┤ ┴ ┬ ┼`)는 ASCII art 시각 구조라 보존한다.

## 아키텍처 개요

콘텐츠는 `data/source/*.json`(정형 데이터)과 `content/posts/*.md`(블로그 + CVE/FVE + CTF/wargame 라이트업)
두 갈래로 저작한다. **`data/source/`, `content/posts/`, `scripts/`, `docs/` 는 손으로 고치는 소스,
그 밖에 생성기가 쓰는 파일(`data/portfolio*.json`, `lib/disclosures.ts`, `public/.well-known/*`,
`public/llms.txt`, `public/pgp-key.asc`)은 산출물이니 절대 직접 고치지 않는다** - 다음 생성 실행에
덮어써진다.

### 생성기: 1개 -> 산출물 6종

```
data/source/*.json  --(node scripts/generate-from-source.mjs)-->
    data/portfolio.json, data/portfolio.ko.json
    lib/disclosures.ts
    public/.well-known/claims.json
    public/.well-known/security.txt (+ public/security.txt)
    public/llms.txt
    public/pgp-key.asc
```

데이터를 고칠 때는 `data/source/*.json`(competitions, cves, labels, pgp, project-text, projects, 한국어는 labels.ko 와 project-text.ko)만
편집하고 `node scripts/generate-from-source.mjs` 를 다시 돌려 산출물을 갱신한다. `projects.json` 의 `featured` 는 홈과
`/work/[id]/` 에 나오는 순서(1부터)다.

### 공통 틀

메뉴, 검색, 푸터는 `app/[locale]/layout.tsx` 한 곳에서만 그린다. 화면 파일에 다시 넣지 않는다.
화면 머리(현재 위치, 제목, 소개)는 `components/PageHeader.tsx` 를 쓴다. 밖으로 나가는 주소(공유, canonical,
RSS)는 `lib/seo.ts` 의 `localeUrl` 로 만든다 - 언어 경로가 빠진 주소는 404 다.

### 선 그림 무대

디자인은 검정과 흰색뿐이고 강조색이 없다. 아주 굵은 제목에서 한 낱말만 가늘게 뺀다(`components/Cut.tsx`, 문구에서는 `<cut>`).
제목 위 작은 라벨, 둥근 상자, 번호 매기기는 쓰지 않는다. 색은 `app/globals.css` 의 변수만 쓴다.

- 그림은 `lib/scene/art.ts` 에 있다. "시간, 크기, 조작값(0~1)을 받아 선을 긋는 함수" 하나가 그림 하나다. 열쇠는 `projects.json` 의 id.
- 그림 사이의 이음은 따로 만들지 않는다. `lib/scene/pen.ts` 가 두 그림의 선을 점으로 적어 두고 옮긴다.
- 홈은 `components/scene/Stage.tsx`, 상세 화면은 `SceneFigure.tsx`, 슬라이더와 끌기가 함께 쓰는 값은 `lib/scene/controls.ts`.
- 그림에 쓰는 숫자(7,000번, 40종, 17팀 중 6위, 6시간)는 기록에 있는 것만 쓴다.
- 공유 그림은 `lib/og.tsx` 가 같은 그림으로 만든다. 글꼴은 `assets/og/`(KS X 1001 한글만 들어 있다).
- 대표 일을 더하려면 `featured` 순서, `art.ts` 의 그림과 `REST`, `messages` 의 `scenes`, `project-text` 의 `short`, `cut`, `lead` 가 필요하다. 빠지면 `pnpm test` 나 타입 검사가 막는다.

### 블로그 파이프라인

`content/posts/*.md` -> `lib/blog.ts`(remark/rehype, `allowDangerousHtml: false`) -> 렌더링.
프런트매터 `tags` 는 `lib/tags.ts` 가 읽어 `/tags`, `/tags/[tag]` 목록을 만든다.

글 목록의 상태는 주소에만 둔다: `/blog/`, `/blog/page/[n]/`, `/blog/category/[분류]/`(와 그 아래 `page/[n]/`).
모두 `components/BlogListing.tsx` 가 그린다. 분류는 `lib/collections.ts` 의 규칙이 태그에서 정한다.
한국어 제목과 요약은 `content/posts-localized/ko/` 에 한국어판이 있으면 그 머리말을, 없으면 `data/source/post-titles.ko.json` 을 쓴다.
글을 새로 쓰면 둘 중 한 곳에 반드시 적는다(`check:i18n` 이 막는다).

### 검색 인덱스

`pnpm build` 의 `postbuild` 라이프사이클이 `scripts/build-search-index.mjs` 를 실행해
`out/search-index.json` 을 만들고, `scripts/build-404.mjs` 가 오류 화면 `out/404.html` 을 만든다. **`next build` 를 직접 돌리면 이 산출물이 안 생긴다 - 반드시
`pnpm build` 로 실행한다.**

## 검증 스크립트

전부 `scripts/` 아래, `pnpm <name>` 으로 실행한다.

| 스크립트 | 파일 | 확인 대상 |
|----------|------|-----------|
| `check:claims` | check-claims.mjs | 기계가독 주장(`claims.json`) 정합성 |
| `check:pgp` | check-pgp.mjs | PGP 키 유효성 |
| `check:residue` | check-residue.mjs | 이전 콘텐츠 잔재 |
| `check:links` | check-links.mjs | href/img src가 `out/` 실제 파일을 가리키는지(누락 시 exit 1) |
| `check:records` | check-records.mjs | 이력서 yaml의 순위/CVE 건수를 `data/source/*` 와 대조. CVE id는 `^CVE-\d{4}-\d{4,}$`, FVE는 별도 |
| `check:i18n` | check-i18n.mjs | en/ko 문구, 사실 기록, 글 제목과 요약의 키, 자리표시자, 숫자가 같은지, 옮기지 않은 문구가 있는지. 뜻은 못 본다 |

`pnpm test` 는 `tests/` 의 단위 시험(분류, 쪽 나누기, 발견 원장, 검색)을 Node 내장 시험 도구로 돌린다.
`pnpm check` 는 typecheck + lint + format:check + check:i18n + check:records + check:claims + check:pgp + test 를 묶어서 돈다.
커밋 전에는 `.githooks/pre-commit` 이 스테이징한 파일의 서식과 린트, 타입, 문구, 단위 시험을 본다. PR 에서는 CI 의 `verify` 가
`pnpm check`, `pnpm build`, `check:links` 를 돌고, 통과해야 main 에 합칠 수 있다.

## i18n

next-intl 사용. en 이 원본이고 ko 는 직접 쓴다. 영어를 고치면 한국어도 같은 커밋에서 고친다.

- 화면 문구: `messages/en.json`, `messages/ko.json`
- 사실 기록(경력, 사례, 훈련, 취약점): `data/source/labels.ko.json`, `project-text.ko.json`, `cves.json` 의 `ko`.
  메시지 파일에 넣지 않는다. 화면은 `lib/portfolio.ts` 의 `getPortfolio(locale)` 로 읽는다.
- 글: `content/posts-localized/ko/` 에 한국어판이 없는 글의 본문만 `DynamicTranslator`(런타임 기계번역)가 옮긴다.
- 말투: 한국어는 말하듯 편한 해요체, 영어는 대화하는 문장. 장면과 사물로 말하고, 과장과 자랑은 넣지 않는다.

번역기는 `data-translate` 를 단 곳만 건드린다. 이름과 사실에는 달지 않는다 - 기계번역은 CoreSecurity 를 "핵심보안",
Locked Shields 를 "잠긴 방패" 로 바꾼다.

## 이력서(CV)

`scripts/cv/` 의 yaml을 고치면 `pnpm cv:pdf`(rendercv + poppler/pdfinfo 필요)로 배포용 PDF를
다시 만든다. PDF는 `public/docs` 에 놓인다. 순위/CVE 건수는 `data/source/*.json` 에서만 고치고
`pnpm check:records` 로 대조한다.

## Git / 배포 워크플로

- `main` push = 배포(`.github/workflows/deploy.yml`): `pnpm install` -> `generate-from-source.mjs`
  -> `pnpm check` -> cosign으로 `claims.json` 서명/검증(Phantomn identity) -> `pnpm build`
  -> `check:links` -> GitHub Pages 업로드. PR에서는 배포 없이 CI(`.github/workflows/ci.yml`)만 돈다.
- 커스텀 도메인은 `public/CNAME` = `blog.ph4nt0m.xyz`.
- 패키지 매니저는 **pnpm**(버전은 `package.json` 의 `packageManager` 필드가 고정). `package-lock.json` 없음.
- 커밋 전에 `git diff --cached --name-status` 로 스테이징 목록을 확인한다(무관한 삭제가 딸려
  들어간 사고 이력이 있다).

## 함정

- **`pnpm dev` 를 켜 둔 채 `pnpm build` 를 돌리지 않는다** - `.next` vendor-chunk가 깨져 500 에러가
  난다. build 전에는 dev 서버를 먼저 끈다.
- 생성기 산출물(`data/portfolio*.json`, `lib/disclosures.ts`, `public/.well-known/*`, `public/llms.txt`,
  `public/pgp-key.asc`)을 직접 편집하지 않는다 - `data/source/*.json` 을 고치고 생성기를 다시 돌린다.
- 지원처에 맞춘 이력서(yaml, PDF)는 이 저장소에 두지 않는다. 공개 저장소라 지원 사실이 드러난다. 저장소 밖 비공개 폴더에서 관리한다.
- CVE 번호를 받으면 `data/source/cves.json` 의 `CVE-UNASSIGNED-*` id 를 실제 번호로 바꾼다(생성기가 id 문자열로 대기/확정을
  구분). 확정 건수가 바뀌므로 `scripts/cv/*.yaml` 의 건수 문구를 고치고 `pnpm check:records` 로 대조한다.
