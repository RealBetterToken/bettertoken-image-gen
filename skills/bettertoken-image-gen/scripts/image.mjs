import { open, mkdir, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { getKey } from './credentials.mjs';

const formats = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

function imageFormat(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  throw new Error('Expected PNG, JPEG or WebP image bytes.');
}

async function attach(form, field, filename, label) {
  const bytes = await readFile(filename);
  const format = imageFormat(bytes);
  if (field === 'mask' && format !== 'png') throw new Error('Supply a PNG mask.');
  form.append(field, new Blob([bytes], { type: formats[format] }), label + '.' + format);
}

function validSize(size) {
  if (size === 'auto') return true;
  if (!/^\d{1,4}x\d{1,4}$/.test(size)) return false;
  const [w, h] = size.split('x').map(Number);
  return w % 16 === 0 && h % 16 === 0 && Math.max(w, h) <= 3840 &&
    Math.max(w, h) <= 3 * Math.min(w, h) && w * h >= 655360 && w * h <= 8294400;
}

async function main() {
  const { values } = parseArgs({ options: {
    'setup-key': { type: 'boolean' }, model: { type: 'string', default: 'gpt-image-2.6-flare' },
    prompt: { type: 'string' }, out: { type: 'string' },
    image: { type: 'string', multiple: true, default: [] }, mask: { type: 'string' },
    size: { type: 'string' }, quality: { type: 'string' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('node image.mjs --setup-key (save or replace a key locally)');
    console.log('node image.mjs [--model gpt-image-2.6-flare|gpt-image-2.6-sunburst|gpt-image-2] --prompt TEXT --out NEW.png [--image FILE ...] [--mask PNG] [--size WxH|auto] [--quality low|medium|high|auto|xhigh|max]');
    return;
  }
  if (values['setup-key']) {
    await getKey({ replace: true });
    console.log('API key saved in the system credential store.');
    return;
  }
  if (!['gpt-image-2.6-flare', 'gpt-image-2.6-sunburst', 'gpt-image-2'].includes(values.model)) throw new Error('Unknown model. See --help.');
  if (!values.prompt?.trim() || !values.out?.toLowerCase().endsWith('.png')) throw new Error('Supply --prompt and a new --out path ending in .png.');
  if (values.mask && !values.image.length) throw new Error('--mask requires --image.');
  const qualities = ['auto', 'low', 'medium', 'high'];
  if (values.model.startsWith('gpt-image-2.6-')) qualities.push('xhigh', 'max');
  if (values.quality !== undefined && !qualities.includes(values.quality)) throw new Error('Invalid quality.');
  if (values.size !== undefined && !validSize(values.size)) throw new Error('Unsupported image size.');

  const fields = { model: values.model, prompt: values.prompt, n: 1, response_format: 'b64_json', output_format: 'png' };
  if (values.size) fields.size = values.size;
  if (values.quality) fields.quality = values.quality;
  const headers = {};
  let body;
  const editing = values.image.length > 0;
  if (editing) {
    body = new FormData();
    for (const [name, value] of Object.entries(fields)) body.append(name, String(value));
    const field = values.image.length === 1 ? 'image' : 'image[]';
    for (const [index, file] of values.image.entries()) await attach(body, field, file, 'input-' + (index + 1));
    if (values.mask) await attach(body, 'mask', values.mask, 'mask');
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(fields);
  }

  const requested = path.resolve(values.out);
  await mkdir(path.dirname(requested), { recursive: true });
  // Reserve the path before billing, including when two calls request the same file.
  const output = await open(requested, 'wx', 0o600);
  let keepRequested = false;
  let saved = requested;
  try {
    const key = await getKey();
    headers.Authorization = 'Bearer ' + key;
    const endpoint = editing ? 'edits' : 'generations';
    const response = await fetch('https://bettertoken.ai/v1/images/' + endpoint, {
      method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.timeout(600000),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      const code = payload?.error?.code;
      const detail = typeof code === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(code) && !code.includes(key) ? ' (' + code + ')' : '';
      const hint = response.status === 401 ? '. Check your key or run --setup-key to replace the saved key.' : '';
      throw new Error('BetterToken returned HTTP ' + response.status + detail + hint);
    }
    const payload = await response.json();
    const encoded = payload?.data?.[0]?.b64_json;
    if (typeof encoded !== 'string' || !encoded.length) throw new Error('Response has no image in data[0].b64_json.');
    const bytes = Buffer.from(encoded, 'base64');
    const format = imageFormat(bytes);
    if (format === 'png') {
      await output.writeFile(bytes);
      keepRequested = true;
    } else {
      // Preserve the delivered bytes if the upstream ignored output_format.
      const { mkdtemp, writeFile } = await import('node:fs/promises');
      const dir = await mkdtemp(path.join(path.dirname(requested), 'image-'));
      saved = path.join(dir, path.basename(requested).slice(0, -4) + '.' + format);
      await writeFile(saved, bytes, { flag: 'wx', mode: 0o600 });
    }
  } finally {
    await output.close();
    if (!keepRequested) await unlink(requested);
  }
  console.log(saved);
}

main().catch(error => {
  console.error(error.code === 'EEXIST' ? 'Output already exists. Choose a new filename.' : error.message);
  process.exitCode = 1;
});
