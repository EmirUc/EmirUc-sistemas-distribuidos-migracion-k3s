import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

async function readReview(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw new RangeError('Cuerpo demasiado grande');
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString());
  if (typeof body?.text !== 'string' || !body.text.trim() || body.text.length > 1000)
    throw new TypeError('Envía text con entre 1 y 1000 caracteres');
  return body.text.trim();
}

export function api(store) {
  return createServer(async (req, res) => {
    function send(status, data) {
      res.writeHead(status, {'content-type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(data));
    }
    try {
      const url = new URL(req.url, 'http://local');
      const route = url.pathname;
      if (req.method === 'GET') {
        if (route === '/healthz' || route === '/api/health') return send(200, {alive:true});
        if (route === '/readyz') { await store.ready(); return send(200, {ready:true}); }
        if (route === '/api/products/cheapest') return send(200, await store.products());
      }
      if (route === '/api/cache/clear' && req.method === 'POST') {
        await store.clear();
        return send(200, {cleared:true});
      }
      const match = route.match(/^\/api\/products\/([\w-]{1,50})\/reviews$/);
      if (!match) return send(404, {error:'Ruta desconocida'});
      const sku = match[1];
      if (req.method === 'GET') return send(200, await store.reviews(sku));
      if (req.method !== 'POST') return send(405, {error:'Método no admitido'});
      const id = req.headers['idempotency-key'] ?? randomUUID();
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) return send(400, {error:'Clave de idempotencia inválida'});
      let text;
      try { text = await readReview(req); }
      catch (error) { return send(error instanceof RangeError ? 413 : 400, {error:'Reseña inválida'}); }
      await store.publish({id, sku, text});
      return send(202, {id, sku});
    } catch (error) {
      console.error(error.name);
      return send(503, {error:'Dependencia temporalmente indisponible'});
    }
  });
}
