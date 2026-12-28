#!/usr/bin/env node
// postbuild: out/en/404/index.html 을 out/404.html 로 옮겨 GitHub Pages 의 오류 화면으로 쓴다.
// 언어 경로가 빠진 주소(/blog/x/ - 예전 공유 링크와 RSS 가 내보냈다)는 /en/blog/x/ 로 보낸다.
// 이동한 뒤에도 없으면 주소가 /en/ 으로 시작하므로 다시 이동하지 않고 안내 화면이 보인다.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const out = path.join(process.cwd(), 'out')
const redirect = `<script>(function(){var p=location.pathname;if(/^\\/(en|ko)(\\/|$)/.test(p)||/\\.[a-z0-9]+$/i.test(p))return;var l='en';try{if(localStorage.getItem('preferred-locale')==='ko')l='ko'}catch(e){}location.replace('/'+l+p+location.search+location.hash)})()</script>`

const page = readFileSync(path.join(out, 'en', '404', 'index.html'), 'utf8')
if (!page.includes('<head>')) throw new Error('build-404: <head> not found in the 404 page')
writeFileSync(
  path.join(out, '404.html'),
  page.replace('<head>', () => `<head>${redirect}`),
)
console.log('build-404: out/404.html')
