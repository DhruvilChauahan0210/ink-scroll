// The Chrome (or Edge, Brave, Chromium) already on this computer, run without a window and with an empty
// profile of its own: no sign-ins, no history, deleted afterwards. Nothing to install.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

export function findChrome() {
  if (process.env.CHROME_PATH) {
    if (existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
    throw new Error(`CHROME_PATH is set, but there is nothing at ${process.env.CHROME_PATH}`);
  }
  const spots = [];
  if (process.platform == 'win32') {
    for (const root of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)) {
      spots.push(join(root, 'Google/Chrome/Application/chrome.exe'), join(root, 'Microsoft/Edge/Application/msedge.exe'), join(root, 'BraveSoftware/Brave-Browser/Application/brave.exe'), join(root, 'Chromium/Application/chrome.exe'));
    }
  } else if (process.platform == 'darwin') {
    for (const root of ['/Applications', join(homedir(), 'Applications')]) {
      for (const name of ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium']) spots.push(join(root, `${name}.app/Contents/MacOS/${name}`));
    }
  } else {
    for (const name of ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser']) {
      for (const dir of (process.env.PATH ?? '').split(delimiter)) spots.push(join(dir, name));
    }
  }
  spots.push(...playwrights());
  const found = spots.find((p) => existsSync(p));
  if (!found) throw new Error('No Chrome, Edge, Brave or Chromium found. Install one, or set CHROME_PATH to its program file.');
  return found;
}

/** The browsers Playwright has downloaded, newest first. */
function playwrights() {
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH || (process.platform == 'win32' ? join(process.env.LOCALAPPDATA ?? '', 'ms-playwright') : process.platform == 'darwin' ? join(homedir(), 'Library/Caches/ms-playwright') : join(homedir(), '.cache/ms-playwright'));
  if (!existsSync(root)) return [];
  const age = (d) => +d.split('-').pop();
  return readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => age(b) - age(a)).flatMap((d) => [
    join(root, d, 'chrome-win64/chrome.exe'), join(root, d, 'chrome-win/chrome.exe'), join(root, d, 'chrome-linux64/chrome'), join(root, d, 'chrome-linux/chrome'),
    join(root, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'), join(root, d, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'),
  ]);
}

/** Start it, talk to it over a pipe (no port is opened), and hand back `page()` and `close()`. */
export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'explain-'));
  const args = [
    '--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions',
    '--disable-sync', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', '--disable-background-networking', '--disable-component-update', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb',
  ];
  // Chrome refuses to run as root with its sandbox: containers only.
  if (process.platform == 'linux' && process.getuid?.() === 0) args.push('--no-sandbox');
  const path = findChrome();
  const chrome = spawn(path, [...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
  const [, , , out, back] = chrome.stdio;
  let said = '';
  chrome.stderr.on('data', (d) => (said = (said + d).slice(-1500)));

  let id = 0;
  let over;
  const waiting = new Map();
  const heard = new Set();
  const end = (why) => {
    over ??= new Error(why);
    for (const w of waiting.values()) w.no(over);
    waiting.clear();
  };
  chrome.on('error', (e) => end(`Could not start ${path}: ${e.message}`));
  chrome.on('exit', () => end(`The browser closed early (${path}).\n${said.trim()}`));
  out.on('error', () => {});
  back.on('error', () => {});

  let parts = [];
  back.on('data', (chunk) => {
    let from = 0;
    for (let at; (at = chunk.indexOf(0, from)) >= 0; from = at + 1) {
      const m = JSON.parse(Buffer.concat([...parts, chunk.subarray(from, at)]).toString());
      parts = [];
      const w = m.id && waiting.get(m.id);
      if (w) {
        waiting.delete(m.id);
        if (m.error) w.no(new Error(`${w.method}: ${m.error.message}`));
        else w.yes(m.result);
      } else for (const fn of heard) fn(m);
    }
    if (from < chunk.length) parts.push(chunk.subarray(from));
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((yes, no) => {
      if (over) return no(over);
      const n = ++id;
      const timer = setTimeout(() => {
        waiting.delete(n);
        no(new Error(`The browser did not answer ${method} within 20 seconds.`));
      }, 20000);
      const then = (fn) => (v) => (clearTimeout(timer), fn(v));
      waiting.set(n, { yes: then(yes), no: then(no), method });
      out.write(JSON.stringify({ id: n, method, params, sessionId }) + '\0');
    });

  async function page() {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    /** Wait for one event, but never for ever. True if it came. */
    const once = (method, ms) =>
      new Promise((yes) => {
        const done = (came) => (clearTimeout(timer), heard.delete(fn), yes(came));
        const fn = (m) => m.sessionId == sessionId && m.method == method && done(true);
        const timer = setTimeout(done, ms, false);
        heard.add(fn);
      });
    const run = async (expression) => {
      const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await call('Page.enable');
    // Several pages at once: each one must go on drawing as if it were in front.
    await call('Emulation.setFocusEmulationEnabled', { enabled: true });
    return {
      call, run,
      size: (width, height, scale = 1, mobile = false) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }),
      async open(url, ms = 25000) {
        const loaded = once('Page.loadEventFired', ms);
        const r = await call('Page.navigate', { url });
        if (r.errorText) throw new Error(`${url} did not open: ${r.errorText}`);
        return loaded;
      },
      /** What the window shows now, scrolled as it is. */
      async view(format = 'png', quality) {
        return Buffer.from((await call('Page.captureScreenshot', { format, quality })).data, 'base64');
      },
      async shot({ x = 0, y = 0, width, height, format = 'png', quality }) {
        const { data } = await call('Page.captureScreenshot', { format, quality, captureBeyondViewport: true, clip: { x, y, width, height, scale: 1 } });
        return Buffer.from(data, 'base64');
      },
    };
  }

  async function close() {
    const gone = new Promise((yes) => (chrome.exitCode != null ? yes() : chrome.once('exit', yes)));
    send('Browser.close').catch(() => {});
    const timer = setTimeout(() => chrome.kill(), 4000);
    await gone;
    clearTimeout(timer);
    // Windows lets go of the files a moment later.
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
    } catch {
      // A leftover empty profile in the temporary folder does no harm.
    }
  }
  return { page, close };
}
