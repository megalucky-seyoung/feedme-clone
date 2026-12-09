# 웹 페이지 본문 추출

## Decisions

- 웹 페이지의 본문과 메타데이터(제목, 저자, 사이트 이름, 게시일, 단어 수)는 `defuddle` 라이브러리의 `defuddle/node`로 추출하고, `markdown: true`로 Markdown을 받습니다.
- defuddle.md의 호스팅 API는 쓰지 않습니다.
- 페이지를 가져오고 변환하는 일은 브라우저가 아니라 이 서비스의 서버에서 합니다.
- 서버가 받은 HTML만 다룹니다. 로그인이 필요하거나 스크립트로만 그려지는 페이지는 본문이 비는 경우로 취급합니다.

## Why

`defuddle` 사용은 사용자가 지정한 필수 조건입니다. 호스팅 API는 무료 요청 수에 한도가 있고, 그 이상은 유료 키가 필요합니다. 서버에서 가져오는 이유는 브라우저가 다른 사이트의 HTML을 직접 읽을 수 없기 때문입니다(CORS).

## Boundaries

- 내부망·`localhost` 주소 차단, 요청 횟수 제한, 캐시 같은 하드닝은 하지 않습니다. 공개 배포 주소에서 서버가 임의의 주소를 대신 가져오는 위험은 알고 남겨 둔 것입니다.

## Reconsider when

- defuddle이 브라우저 없이 Markdown 변환을 지원하지 않게 바뀔 때

## Evidence worth preserving

- `defuddle@0.19.13` + `linkedom@0.18.15`, Node 26.14.0에서 시험한 결과: `https://stephango.com/saw`는 제목·저자와 Markdown 745자, `https://en.wikipedia.org/wiki/Markdown`은 저자 없이 Markdown 34,207자가 나왔습니다.
- `defuddle/node`는 ESM 전용이지만, 이 프로젝트의 Next.js 서버 번들에서 `next.config.ts` 설정을 따로 손대지 않고 불러와지며 Vercel 배포에서도 동작합니다. 번들 문제를 가정하고 다른 DOM 구현이나 설정을 먼저 찾을 필요는 없습니다.
