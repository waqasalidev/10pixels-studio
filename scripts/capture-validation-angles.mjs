import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = 'C:\\Users\\Sonu Sheikh\\AppData\\Local\\Temp\\chrome_val_' + Date.now();
const artifactDir = 'C:\\Users\\Sonu Sheikh\\.gemini\\antigravity\\brain\\38eaa1b0-21ca-4668-8770-b7edc549ec10';

const chrome = spawn(chromePath, [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--remote-debugging-port=9222',
  `--user-data-dir=${profileDir}`,
  '--headless=new',
  '--disable-gpu-shader-disk-cache',
  '--no-first-run',
  'about:blank'
], { stdio: 'pipe' });

let wsUrlPromiseResolve;
const wsUrlPromise = new Promise(resolve => wsUrlPromiseResolve = resolve);

chrome.stderr.on('data', d => {
  const str = d.toString();
  const match = str.match(/DevTools listening on (ws:\/\/[^\s\r\n]+)/);
  if (match) {
    wsUrlPromiseResolve(match[1]);
  }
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

  console.log('Waiting 10 seconds for scene and models to render...');
  await new Promise(r => setTimeout(r, 10000));

  // Helper to position camera in R3F
  async function setCamera(pos, target) {
    const expr = `
      (() => {
        const c = document.querySelector('canvas');
        if (!c) return 'no canvas';
        const k = Object.keys(c).find(x => x.startsWith('__reactFiber$'));
        let curr = c[k], state = null;
        while (curr && !state) {
          if (curr.memoizedProps?.store?.getState) state = curr.memoizedProps.store.getState();
          curr = curr.return;
        }
        if (!state) return 'no r3f state';
        const cam = state.camera;
        const controls = state.controls;
        cam.position.set(${pos[0]}, ${pos[1]}, ${pos[2]});
        if (controls) {
          controls.target.set(${target[0]}, ${target[1]}, ${target[2]});
          controls.update();
        } else {
          cam.lookAt(${target[0]}, ${target[1]}, ${target[2]});
        }
        state.gl.render(state.scene, cam);
        return 'ok';
      })()
    `;
    await sendSession('Runtime.evaluate', { expression: expr });
    await new Promise(r => setTimeout(r, 1000));
  }

  // 1. Capture Front Studio View
  console.log('Capturing Front Studio View...');
  await setCamera([0.0, 1.55, 4.6], [0.1, 0.9, -1.2]);
  let shot = await sendSession('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'milestone2_1_validated_front.png'), Buffer.from(shot.data, 'base64'));
  console.log('  Saved milestone2_1_validated_front.png');

  // 2. Capture Three-Quarter Perspective View
  console.log('Capturing Three-Quarter Perspective View...');
  await setCamera([3.6, 2.6, 3.2], [0.0, 0.9, -1.2]);
  shot = await sendSession('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'milestone2_1_validated_three_quarter.png'), Buffer.from(shot.data, 'base64'));
  console.log('  Saved milestone2_1_validated_three_quarter.png');

  // 3. Capture Top-Down Plan View
  console.log('Capturing Top-Down Plan View...');
  await setCamera([0.0, 8.5, -1.2], [0.0, 0.0, -1.2]);
  shot = await sendSession('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactDir, 'milestone2_1_validated_top_down.png'), Buffer.from(shot.data, 'base64'));
  console.log('  Saved milestone2_1_validated_top_down.png');

  await send('Target.closeTarget', { targetId });
  ws.close();
  chrome.kill();
  console.log('All 3 validation angles successfully captured!');
}

run().catch(e => {
  console.error(e);
  chrome.kill();
});
