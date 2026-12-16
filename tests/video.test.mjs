import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createWorker } from '../worker/checkout.mjs';
import { videoResponse, videoSizes } from '../worker/video.mjs';

const origin = 'https://taylorintelligence.ai';
const movie = '/media/video/agaas-09-mobile.mp4';
const read = path => new URL('..' + path, import.meta.url);
const request = (range, headers = {}, method = 'GET') =>
  new Request(origin + movie, { method, headers: range ? { Range: range, ...headers } : headers });

function fixture(knownLength = false) {
  return { fetch: async req => {
    const body = new ReadableStream({
      start(controller) {
        for (const s of ['012', '345', '6789']) controller.enqueue(new TextEncoder().encode(s));
        controller.close();
      },
    });
    const headers = { 'Content-Type': 'video/mp4', ETag: '"demo"' };
    if (knownLength) headers['Content-Length'] = '10';
    return new Response(req.method === 'HEAD' ? null : body, { headers });
  }};
}

test('all published MP4s have the right byte count and an explicit Worker route', () => {
  const config = readFileSync(read('/wrangler.jsonc'), 'utf8');
  const paths = JSON.parse(config.match(/"run_worker_first"\s*:\s*(\[[^\]]*\])/)[1]);
  const html = ['/index.html', '/distribution/index.html'].map(p => readFileSync(read(p), 'utf8')).join('');
  const videos = [...html.matchAll(/<source src="([^"]+\.mp4)"/g)].map(m => m[1]);
  assert.deepEqual(new Set(videos), new Set(videoSizes.keys()));
  assert.deepEqual(new Set(paths.filter(s => s.endsWith('.mp4'))), new Set(videos));
  for (const [path, size] of videoSizes) assert.equal(statSync(read(path)).size, size);
});

test('partial responses cover a probe, a multi-chunk seek, open and suffix ranges', async () => {
  for (const [range, body, from, to] of [
    ['0-1', '01', 0, 1], ['2-7', '234567', 2, 7], ['7-', '789', 7, 9],
    ['-4', '6789', 6, 9], ['8-30', '89', 8, 9], ['0-', '0123456789', 0, 9],
  ]) {
    const res = await videoResponse(request('bytes=' + range), fixture(), 10);
    assert.equal(res.status, 206);
    assert.equal(res.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(res.headers.get('Content-Range'), 'bytes ' + from + '-' + to + '/10');
    assert.equal(res.headers.get('Content-Length'), String(body.length));
    assert.equal(res.headers.get('ETag'), '"demo"');
    assert.equal(await res.text(), body);
  }
});

test('out of bounds requests return 416 with the actual size', async () => {
  for (const range of ['10-', '15-40', '7-4', '-0']) {
    const res = await videoResponse(request('bytes=' + range), fixture(), 10);
    assert.equal(res.status, 416);
    assert.equal(res.headers.get('Content-Range'), 'bytes */10');
    assert.equal(await res.text(), '');
  }
});

test('plain GET, HEAD, stale validators and unsupported ranges preserve the full asset', async () => {
  const worker = createWorker();
  const env = { ASSETS: fixture(true) };
  for (const req of [request(), request('bytes=2-', { 'If-Range': '"old"' }), request('bytes=0-1,3-4'),
    request('invalid'), request('bytes=0-1', {}, 'HEAD')]) {
    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Length'), '10');
    assert.equal(res.headers.get('Accept-Ranges'), 'bytes');
    assert.equal(await res.text(), req.method === 'HEAD' ? '' : '0123456789');
  }
  const partial = await worker.fetch(request('bytes=0-1', { 'If-Range': '"demo"' }), env);
  assert.equal(partial.status, 206);
  assert.equal(await partial.text(), '01');
});

test('native partial responses and unrelated static requests pass through unchanged', async () => {
  const worker = createWorker();
  const native = new Response('01', { status: 206 });
  const asset = new Response('unrelated');
  const env = { ASSETS: { fetch: async req => req.url === origin + movie ? native : asset } };
  assert.equal(await worker.fetch(request('bytes=0-1'), env), native);
  assert.equal(await worker.fetch(new Request(origin + '/other.mp4'), env), asset);
});
