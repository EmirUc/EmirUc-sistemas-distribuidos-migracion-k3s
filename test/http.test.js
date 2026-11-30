import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {api} from '../src/http.js';

async function fixture(t, overrides = {}) {
  const events = [];
  const store = {ready:async()=>{}, products:async()=>[{sku:'ST-001'}],
    reviews:async()=>[], clear:async()=>1, publish:async event=>events.push(event), ...overrides};
  const server = api(store);
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const request = (path, options) => fetch('http://127.0.0.1:'+server.address().port+path,options);
  return {events, request};
}
const path = '/api/products/ST-001/reviews';
test('el catálogo se obtiene por la ruta del parcial 2',async t=>{
  const f = await fixture(t);
  assert.deepEqual(await (await f.request('/api/products/cheapest')).json(),[{sku:'ST-001'}]);
});
test('una reseña conserva la clave y devuelve aceptación tras publicar',async t=>{
  const f = await fixture(t);
  const r = await f.request(path,{method:'POST',headers:{'Idempotency-Key':'abc'},body:'{"text":" Hola "}'});
  assert.equal(r.status,202);
  assert.deepEqual(f.events,[{id:'abc',sku:'ST-001',text:'Hola'}]);
});
test('se rechazan reseñas vacías y JSON incorrecto antes de publicar',async t=>{
  const f = await fixture(t);
  for(const body of ['{}','{','{"text":"  "}']) assert.equal((await f.request(path,{method:'POST',body})).status,400);
  assert.equal(f.events.length,0);
});
test('un fallo del broker llega al cliente como 503',async t=>{
  const f = await fixture(t,{publish:async()=>{throw Error('offline')}});
  assert.equal((await f.request(path,{method:'POST',body:'{"text":"Hola"}'})).status,503);
});
test('la sonda de vida sigue accesible cuando falla la de disponibilidad',async t=>{
  const f = await fixture(t,{ready:async()=>{throw Error('offline')}});
  assert.equal((await f.request('/readyz')).status,503);
  assert.equal((await f.request('/healthz')).status,200);
});
