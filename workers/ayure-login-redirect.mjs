/**
 * AYURE login vanity-domain repair.
 * Public navigation only; does not implement authentication.
 */
function handleRequest(request) {
  let u;
  try { u = new URL(request.url); } catch { return new Response('Not found', { status: 404 }); }
  if (u.protocol !== 'https:' || u.hostname !== 'login.ayure.us') {
    return new Response('Not found', { status: 404 });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', {
      status: 405, headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store' }
    });
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: 'https://ayure.us/join',
      'Cache-Control': 'no-store, max-age=0',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
export default { fetch: handleRequest };