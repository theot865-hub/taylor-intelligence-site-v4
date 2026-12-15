// The ASSETS binding can omit Content-Length inside the Worker. The test
// checks these byte counts and the three routing rules against the files.
export const videoSizes = new Map([
  ['/media/video/agaas-09-mobile.mp4', 21888017],
  ['/media/video/agaas-08-1080.mp4', 22910982],
  ['/distribution/demo/demo.mp4', 2413185],
]);

// Static assets can return the entire MP4 even when a player asks for a
// slice. Translate that response for native seeking, without buffering a film.
function slice(body, start, end) {
  let offset = 0;
  const stream = body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      const from = Math.max(0, start - offset);
      const until = Math.min(chunk.length, end + 1 - offset);
      if (from < until) controller.enqueue(chunk.subarray(from, until));
      offset += chunk.length;
      if (offset > end) controller.terminate();
    },
  }));

  // Workers needs a known-length stream to send a Content-Length header.
  if (typeof FixedLengthStream === 'undefined') return stream;
  const { readable, writable } = new FixedLengthStream(end - start + 1);
  // pipeTo propagates failures to the reader. A seek cancels the old stream.
  stream.pipeTo(writable).catch(() => {});
  return readable;
}

export async function videoResponse(request, assets, fileSize) {
  const asset = await assets.fetch(request);
  if (asset.status !== 200 || asset.headers.get('Content-Type') !== 'video/mp4') return asset;

  const size = Number(asset.headers.get('Content-Length') || fileSize);
  if (!Number.isSafeInteger(size) || size <= 0) return asset;
  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Length', String(size));
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range') || '');
  const validator = request.headers.get('If-Range');
  if (request.method !== 'GET' || !range || (!range[1] && !range[2]) ||
      (validator && validator !== headers.get('ETag') && validator !== headers.get('Last-Modified'))) {
    return new Response(asset.body, { headers });
  }

  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    asset.body.cancel().catch(() => {});
    return new Response(null, { status: 416, headers: {
      'Accept-Ranges': 'bytes', 'Content-Range': 'bytes */' + size,
    } });
  }

  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('Content-Length', String(end - start + 1));
  const body = start === 0 && end === size - 1 ? asset.body : slice(asset.body, start, end);
  return new Response(body, { status: 206, headers });
}
