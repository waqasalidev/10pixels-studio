import http from 'http';

async function getWsUrl() {
  return new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json/list', r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => {
        const list = JSON.parse(d);
        const page = list.find(t => t.type === 'page' && t.url.includes('3000'));
        if (page) resolve(page.webSocketDebuggerUrl);
        else reject(new Error('No localhost:3000 page found'));
      });
    }).on('error', reject);
  });
}

async function run() {
  const wsUrl = await getWsUrl();
  console.log('Connecting to live page:', wsUrl);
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

  await send('Runtime.enable');

  const expr = `
    (() => {
      // Find Three.js scenes from DOM or fiber
      const canvas = document.querySelector('canvas');
      if (!canvas) return 'No canvas';
      const fiberKey = Object.keys(canvas).find(k => k.startsWith('__reactFiber$'));
      if (!fiberKey) return 'No fiber key on canvas';
      
      let fiber = canvas[fiberKey];
      // walk up/down to find R3F root state
      let r3fState = null;
      let curr = fiber;
      while (curr) {
        if (curr.memoizedProps?.store?.getState) {
          r3fState = curr.memoizedProps.store.getState();
          break;
        }
        if (curr.stateNode?._store?.getState) {
          r3fState = curr.stateNode._store.getState();
          break;
        }
        curr = curr.return;
      }

      if (!r3fState) {
        // Search in canvas parent
        const parent = canvas.parentElement;
        for (const k of Object.keys(parent)) {
          if (parent[k]?.memoizedProps?.store?.getState) {
            r3fState = parent[k].memoizedProps.store.getState();
            break;
          }
        }
      }

      if (!r3fState) return 'Could not find r3fState';

      const scene = r3fState.scene;
      const models = [
        'abstractChromeSculpture',
        'cameraLens',
        'luxurySofa',
        'octaboxSoftbox',
        'productPackaging',
        'studioTripod',
        'typographySculpture'
      ];

      const report = {};
      models.forEach(m => {
        const obj = scene.getObjectByName('model-' + m);
        if (!obj) {
          report[m] = 'NOT_FOUND_IN_SCENE';
        } else {
          obj.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(obj);
          const size = new THREE.Vector3();
          box.getSize(size);
          report[m] = {
            position: [obj.position.x, obj.position.y, obj.position.z],
            scale: [obj.scale.x, obj.scale.y, obj.scale.z],
            visible: obj.visible,
            childrenCount: obj.children.length,
            boxMin: [box.min.x.toFixed(2), box.min.y.toFixed(2), box.min.z.toFixed(2)],
            boxMax: [box.max.x.toFixed(2), box.max.y.toFixed(2), box.max.z.toFixed(2)],
            size: [size.x.toFixed(2), size.y.toFixed(2), size.z.toFixed(2)]
          };
        }
      });

      return report;
    })()
  `;

  const res = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  console.log('LIVE THREE.JS SCENE REPORT:\n', JSON.stringify(res.result.value, null, 2));

  ws.close();
}

run().catch(console.error);
