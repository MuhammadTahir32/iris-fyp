// Byte-range support for the "Why I.R.I.S." video (docs/REDESIGN_PLAN.md §5). Cloudflare's static assets answer
// a Range request with the whole file (200); Safari on iPhone and Mac needs 206 partial responses to play video.
// wrangler.jsonc routes only /assets/*.mp4 and /assets/*.webm through this Worker; everything else is served as
// plain static assets. The clips are under 1 MB, so slicing in memory is cheap.

export default {
  async fetch(request, env) {
    const asset = await env.ASSETS.fetch(request.url, { method: request.method });
    const range = request.headers.get("Range");
    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");
    if (!range || asset.status !== 200 || request.method !== "GET") {
      return new Response(asset.body, { status: asset.status, headers });
    }

    const body = await asset.arrayBuffer();
    const size = body.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    let start = -1;
    let end = -1;
    if (match && (match[1] || match[2])) {
      if (match[1] === "") {
        start = Math.max(0, size - Number(match[2])); // "bytes=-500": the last 500 bytes
        end = size - 1;
      } else {
        start = Number(match[1]);
        end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
      }
    }
    if (start < 0 || start > end || start >= size) {
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(body.slice(start, end + 1), { status: 206, headers });
  },
};
