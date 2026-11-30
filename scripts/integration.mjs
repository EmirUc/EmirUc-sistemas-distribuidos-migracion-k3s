import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
const base = process.env.BASE_URL || 'http://127.0.0.1:8080';
async function waitFor(check) {
  let lastError;
  for(let i=0;i<60;i++) {
    try { return await check(); }
    catch(error) { lastError=error; await delay(1500); }
  }
  throw lastError;
}
const get = async path => {
  const response=await fetch(base+path,{signal:AbortSignal.timeout(4000)});
  assert.equal(response.status,200);
  return response.json();
};
const rows = await waitFor(async()=>{
  const rows=await get('/api/products/cheapest'); assert.ok(rows.length); return rows;
});
const path='/api/products/'+encodeURIComponent(rows[0].sku)+'/reviews';
const id=randomUUID();
for(let i=0;i<2;i++) {
  const response=await fetch(base+path,{method:'POST',headers:{'Idempotency-Key':id,'content-type':'application/json'},
    body:JSON.stringify({text:'Validación de entrega '+id}),signal:AbortSignal.timeout(5000)});
  assert.equal(response.status,202);
}
await waitFor(async()=>{
  const reviews=await get(path); assert.equal(reviews.filter(r=>r.id===id).length,1);
});
console.log('Catálogo disponible y reseña persistida con la clave',id);
