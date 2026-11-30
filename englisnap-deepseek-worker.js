// Cloudflare Worker: App Inventor Web.PostFile sends the camera's JPEG as raw bytes.
// The caller supplies its DeepSeek API key in Authorization; never publish the key in this file.
const WORDS = new Set(`desk chair board pen pencil notebook scissors ruler backpack book bed sofa lamp umbrella glasses watch shoe hat fridge clock tree flower leaf grass mountain rain cloud bird dog cat mouse keyboard screen laptop printer headphones camera phone tablet charger bottle cup bowl spoon kettle bread banana apple milk mask plant moss`.split(' '));

function reply(requestId, status, value, httpStatus = 200) {
  const safe = String(value).replace(/[|\r\n]/g, ' ').slice(0, 160);
  return new Response(`${requestId}|${status}|${safe}`, {
    status: httpStatus,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function encodeBase64(bytes) {
  let result = '';
  for (let i = 0; i < bytes.length; i += 32768) {
    result += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }
  return btoa(result);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const requestId = /^\d{1,10}$/.test(url.searchParams.get('request') || '')
      ? url.searchParams.get('request') : '0';
    if (url.pathname !== '/recognize' || request.method !== 'POST') {
      return reply(requestId, 'unavailable', 'bad-route', 404);
    }
    const auth = process.env.DEEPSEEK_API_KEY
      ? `Bearer ${process.env.DEEPSEEK_API_KEY.trim()}`
      : request.headers.get('Authorization') || '';
    if (!/^Bearer\s+[A-Za-z0-9_-]{12,200}$/.test(auth)) {
      return reply(requestId, 'unavailable', 'missing-api-key', 401);
    }
    if (Number(request.headers.get('Content-Length')) > 8 * 1024 * 1024) {
      return reply(requestId, 'unavailable', 'image-too-large', 413);
    }
    let bytes;
    try { bytes = new Uint8Array(await request.arrayBuffer()); }
    catch { return reply(requestId, 'unavailable', 'upload-failed', 400); }
    if (bytes.length < 100 || bytes.length > 8 * 1024 * 1024 ||
        bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      return reply(requestId, 'unavailable', 'expected-jpeg', 400);
    }
    const body = {
      model: 'deepseek-flash', stream: false, max_tokens: 32,
      messages: [{ role: 'user', content: [
        { type: 'text', text: `Identify the main physical object in this photo. Choose exactly one word from this list, or NONE when you cannot clearly identify one: ${[...WORDS].join(', ')}. Reply with that single English word only.  A laptop computer is laptop, even if its screen shows an app. A computer mouse, including a gaming or wireless mouse, is mouse.` },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${encodeBase64(bytes)}`, detail: 'low' } },
      ] }],
    };
    let api;
    try {
      api = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(35000),
      });
    } catch { return reply(requestId, 'unavailable', 'network-error', 502); }
    if (!api.ok) return reply(requestId, 'unavailable', `deepseek-http-${api.status}`, 502);
    let answer;
    try { answer = (await api.json()).choices?.[0]?.message?.content?.trim().toLowerCase(); }
    catch { return reply(requestId, 'unavailable', 'invalid-api-response', 502); }
    const word = /\b(computer mouse|gaming mouse|wireless mouse|pointing device)\b/i.test(answer || '')
  ? 'mouse'
  : answer?.match(/^[a-z]+/)?.[0];
    if (!word || !WORDS.has(word)) return reply(requestId, 'unavailable', 'no-confident-match');
    return reply(requestId, 'ok', word);
  },
};
