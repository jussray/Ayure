import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../workers/ayure-login-redirect.mjs';
const ENTRY='https://login.ayure.us/';
const TARGET='https://ayure.us/join';

test('GET forwards only to canonical public join entry', async () => {
  const res=await handler.fetch(new Request(ENTRY));
  assert.equal(res.status,302);
  assert.equal(res.headers.get('location'),TARGET);
  assert.equal(res.headers.get('cache-control'),'no-store, max-age=0');
  assert.equal(res.headers.get('set-cookie'),null);
});
test('untrusted query values never propagate to redirect or headers',async()=>{
  const res=await handler.fetch(new Request(ENTRY+'?next=https%3A%2F%2Fevil.invalid%2F&token=secret&code=test'));
  assert.equal(res.headers.get('location'),TARGET);
  assert.ok(!JSON.stringify([...res.headers]).includes('secret'));
});
test('HEAD has the same destination and no body',async()=>{
  const res=await handler.fetch(new Request(ENTRY,{method:'HEAD'}));
  assert.equal(res.status,302);
  assert.equal(res.headers.get('location'),TARGET);
  assert.equal(await res.text(),'');
});
test('POST is denied without forwarding sensitive request bodies',async()=>{
  const res=await handler.fetch(new Request(ENTRY,{method:'POST',body:'password=do-not-send'}));
  assert.equal(res.status,405);
  assert.equal(res.headers.get('allow'),'GET, HEAD');
});
test('refuses different host even with the same pathname',async()=>{
  for(const url of ['https://app.ayure.us/','https://login.ayure.us.evil.invalid/','http://login.ayure.us/']){
    const res=await handler.fetch(new Request(url));
    assert.equal(res.status,404,url);
  }
});
test('restricts indexing and referrers on the alias',async()=>{
  const res=await handler.fetch(new Request(ENTRY));
  assert.equal(res.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal(res.headers.get('referrer-policy'),'no-referrer');
});
