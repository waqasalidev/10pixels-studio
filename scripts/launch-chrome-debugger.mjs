import { spawn } from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profileDir = 'C:\\Users\\Sonu Sheikh\\AppData\\Local\\Google\\Chrome\\User Data Dev';
const standardUserData = 'C:\\Users\\Sonu Sheikh\\AppData\\Local\\Google\\Chrome\\User Data';

console.log('Launching persistent Chrome process with remote debugging on port 9222...');

const chromeProc = spawn(chromePath, [
  '--remote-debugging-port=9222',
  `--user-data-dir=${profileDir}`,
  '--headless=new',
  '--disable-gpu-shader-disk-cache',
  '--no-first-run',
  'http://localhost:3000'
], {
  stdio: 'pipe'
});

chromeProc.stdout.on('data', d => console.log('[Chrome STDOUT]:', d.toString().trim()));
chromeProc.stderr.on('data', d => console.log('[Chrome STDERR]:', d.toString().trim()));

chromeProc.on('exit', (code) => {
  console.log('Chrome process terminated with code:', code);
  process.exit(code || 0);
});

// Poll until DevTools is ready, then write DevToolsActivePort and stay alive
let ready = false;
const checkDevTools = () => {
  if (ready) return;
  http.get('http://127.0.0.1:9222/json/version', (res) => {
    let data = '';
    res.on('data', c => data += c);
    res.on('end', () => {
      try {
        const json = JSON.parse(data);
        const wsUrl = json.webSocketDebuggerUrl;
        const wsPath = wsUrl.replace(/^ws:\/\/[^/]+/, '');

        const activePortFile = path.join(standardUserData, 'DevToolsActivePort');
        fs.writeFileSync(activePortFile, `9222\n${wsPath}\n`);
        console.log(`[DAEMON] Chrome live on port 9222. ActivePort written to ${activePortFile}`);
        ready = true;
      } catch (e) {
        setTimeout(checkDevTools, 500);
      }
    });
  }).on('error', () => {
    setTimeout(checkDevTools, 500);
  });
};

setTimeout(checkDevTools, 1000);
