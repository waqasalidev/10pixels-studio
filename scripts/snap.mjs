import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = 'C:\\Users\\Sonu Sheikh\\AppData\\Local\\Temp\\chrome_snap_' + Date.now();
const outPath = 'C:\\Users\\Sonu Sheikh\\.gemini\\antigravity\\brain\\38eaa1b0-21ca-4668-8770-b7edc549ec10\\milestone2_1_final_rendered_studio.png';

const chrome = spawn(chromePath, [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--remote-debugging-port=9222',
  `--user-data-dir=${profileDir}`,
  '--headless=new',
  '--disable-gpu-shader-disk-cache',
  '--window-size=1600,900',
  '--no-first-run',
  'about:blank'
], { stdio: 'pipe' });

let wsUrlResolve;
const wsUrlPromise = new Promise(r => wsUrlResolve = r);

chrome.stderr.on('data', d => {
  const match = d.toString().match(/DevTools listening on (ws:\/\/[^\s\r\n]+)/);
  if (match) wsUrlResolve(match[1]);
});

async function run() {
  const wsUrl = await wsUrlPromise;
  const ws = new globalThis.WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const msgId = id++;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id === msgId) {
        ws.removeEventListener('message', handler);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });

  const { targetId } = await send('Target.createTarget', { url: 'http://localhost:3000' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  const sendSession = (method, params = {}) => new Promise((resolve, reject) => {
    const msgId = id++;
    const handler = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id === msgId) {
        ws.removeEventListener('message', handler);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id: msgId, sessionId, method, params }));
  });

  await sendSession('Runtime.enable');
  await sendSession('Page.enable');

  console.log('Waiting 10s for scene and deferred models to stabilize...');
  await new Promise(r => setTimeout(r, 10000));

  const shot = await sendSession('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
  console.log('Captured screenshot to:', outPath);

  await send('Target.closeTarget', { targetId });
  ws.close();
  chrome.kill();
}

run().catch(err => {
  console.error(err);
  chrome.kill();
});
