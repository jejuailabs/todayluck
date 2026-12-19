// Turns the AI reading on: copies the Claude key from ../infoavatar/.env.local to this Vercel project, then redeploys. Never prints the key.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), source = fileURLToPath(new URL('../../infoavatar/.env.local', import.meta.url));
const key = /^\s*(?:export\s+)?ANTHROPIC_API_KEY\s*=\s*["']?(sk-ant-[\w-]+)/m.exec(readFileSync(source, 'utf8'))?.[1];
if (!key) { console.error('infoavatar에서 Claude 키를 찾지 못했어요.'); process.exit(1); }
if (process.argv.includes('--check')) { console.log('키를 찾았어요. 아직 아무것도 바꾸지 않았어요.'); process.exit(); }
const vercel = (args, input) => spawnSync(`vercel ${args}`, { cwd: root, shell: true, encoding: 'utf8', input });
console.log('1/3 키가 작동하는지 확인 중...');
const t = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Say hi.' }] }) });
if (!t.ok) { const e = await t.json().catch(() => ({})); console.error(`이 키는 쓸 수 없어요 (${t.status}: ${e.error?.message || ''}). 아무것도 바꾸지 않았어요.`); process.exit(1); }
console.log('2/3 Vercel에 키 등록 중...');
const a = vercel('env add ANTHROPIC_API_KEY production --sensitive --force', key);
if (a.status) { console.error('등록 실패:', (a.stderr || '').replaceAll(key, '***').slice(-400)); process.exit(1); }
console.log('3/3 다시 배포 중...');
const d = vercel('deploy --prod --yes');
if (d.status) { console.error('배포 실패:', (d.stderr || '').slice(-400)); process.exit(1); }
const ok = (await (await fetch('https://todayluck.vercel.app/api/reading', { cache: 'no-store' })).json()).ready;
console.log(ok ? '완료! AI 풀이가 켜졌어요.' : '배포는 됐지만 아직 꺼진 것으로 보여요.');
