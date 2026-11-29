import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = 'C:\\Users\\Sonu Sheikh\\AppData\\Local\\Temp\\chrome_cdp_' + Date.now();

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
  console.log('[Chrome STDERR]:', str.trim());
  const match = str.match(/DevTools listening on (ws:\/\/[^\s\r\n]+)/);
  if (match) {
    console.log('Detected DevTools WS:', match[1]);
    wsUrlPromiseResolve(match[1]);
  }
});
chrome.on('exit', code => console.log('[Chrome exited]:', code));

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

  // Console log listening
  const logs = [];
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === 'Runtime.consoleAPICalled') {
      logs.push(msg.params.args.map(a => a.value || a.description).join(' '));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      console.error('Browser Exception:', msg.params.exceptionDetails);
    }
  });

  console.log('Waiting 9 seconds for scene and deferred assets to stabilize...');
  await new Promise(r => setTimeout(r, 9000));

  const expr = `
    (() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) return 'No canvas found';
      
      let fiber = canvas[Object.keys(canvas).find(k => k.startsWith('__reactFiber$'))];
      let r3fState = null;
      let curr = fiber;
      while (curr && !r3fState) {
        if (curr.memoizedProps?.store?.getState) r3fState = curr.memoizedProps.store.getState();
        if (curr.stateNode?._store?.getState) r3fState = curr.stateNode._store.getState();
        curr = curr.return;
      }
      if (!r3fState) {
        const parent = canvas.parentElement;
        for (const k of Object.keys(parent)) {
          if (parent[k]?.memoizedProps?.store?.getState) {
            r3fState = parent[k].memoizedProps.store.getState();
            break;
          }
        }
      }
      if (!r3fState) return 'Could not find R3F root state';

      const scene = r3fState.scene;
      const models = [
        'luxurySofa',
        'cameraLens',
        'studioTripod',
        'octaboxSoftbox',
        'productPackaging',
        'abstractChromeSculpture',
        'typographySculpture'
      ];

      const report = {};
      models.forEach(m => {
        const obj = scene.getObjectByName('model-' + m);
        if (!obj) {
          report[m] = 'NOT_FOUND';
        } else {
          obj.updateMatrixWorld(true);
          const box = new window.__THREE__.Box3().setFromObject(obj);
          const size = new window.__THREE__.Vector3();
          box.getSize(size);
          report[m] = {
            pos: [obj.position.x, obj.position.y, obj.position.z],
            scale: [obj.scale.x, obj.scale.y, obj.scale.z],
            size: [size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3)],
            minY: box.min.y.toFixed(3),
            maxY: box.max.y.toFixed(3)
          };
        }
      });
      return report;
    })()
  `;

  // Expose THREE on window if not exposed
  await sendSession('Runtime.evaluate', {
    expression: `if (window.THREE) window.__THREE__ = window.THREE; else {
      const c = document.querySelector('canvas');
      const f = c[Object.keys(c).find(k => k.startsWith('__reactFiber$'))];
      // walk up
      let s = null, curr = f;
      while (curr && !s) {
        if (curr.memoizedProps?.store?.getState) s = curr.memoizedProps.store.getState();
        curr = curr.return;
      }
      if (s) window.__THREE__ = s.scene.constructor.prototype.constructor;
    }`
  });

  const res = await sendSession('Runtime.evaluate', { expression: expr, returnByValue: true });
  console.log('LIVE SCENE OBJECT REPORT:\n', JSON.stringify(res.result.value, null, 2));

  // Screenshot
  const shotRes = await sendSession('Page.captureScreenshot', { format: 'png' });
  const outShot = 'C:/Users/Sonu Sheikh/.gemini/antigravity/brain/38eaa1b0-21ca-4668-8770-b7edc549ec10/milestone2_1_rendered_studio.png';
  fs.writeFileSync(outShot, Buffer.from(shotRes.data, 'base64'));
  console.log('Saved rendered studio screenshot to:', outShot);
  console.log('Captured Console Logs:\n', logs.slice(0, 20).join('\n'));

  await send('Target.closeTarget', { targetId });
  ws.close();
  chrome.kill();
}

run().catch(e => {
  console.error(e);
  chrome.kill();
});
