import test from 'node:test';
import assert from 'node:assert/strict';
import { accountRequestSchema, contentPayloadSchema, settingsSchema, amountSchema, mediaPathSchema } from '../src/lib/validation';
import { EMPTY_PAYLOAD, DEFAULT_SETTINGS } from '../src/lib/types';
test('payload rejects unsafe URLs, paths, extra JSON keys and invalid photos', () => {
  assert.equal(contentPayloadSchema.safeParse({...EMPTY_PAYLOAD,title:'Valid'}).success, true);
  for (const patch of [{videoUrl:'javascript:alert(1)'},{videoUrl:'https://evil.test/video'}, {coverPath:'../private.webp'}, {photos:[{path:'https://evil.test/image.webp',caption:''}]}, {role:'owner'}, {date:'2026-99-99'}]) {
    assert.equal(contentPayloadSchema.safeParse({...EMPTY_PAYLOAD,title:'Valid',...patch}).success, false, JSON.stringify(patch));
  }
});
test('budgets reject negative, fractional and unsafe rupiah amounts', () => {
  assert.equal(amountSchema.parse('0'),0);
  assert.equal(amountSchema.parse('100000'),100000);
  for (const value of ['-1','1.5','1e3','9007199254740992','', 'Infinity']) assert.equal(amountSchema.safeParse(value).success,false,value);
});
test('settings only accept safe contact targets and exact keys', () => {
  assert.equal(settingsSchema.safeParse(DEFAULT_SETTINGS).success,true);
  for(const patch of [{mapsUrl:'javascript:alert(1)'},{instagram:'https://evil.test'},{tiktok:'javascript:alert(1)'},{tiktok:'https://www.tiktok.com.evil.test/@kkm.bhumakarsa'},{tiktok:'https://www.tiktok.com/@kkm.bhumakarsa?redirect=evil'},{whatsapp:'a<script>'},{email:'bad'},{unknown:'x'}]) assert.equal(settingsSchema.safeParse({...DEFAULT_SETTINGS,...patch}).success,false);
  assert.equal(settingsSchema.safeParse({...DEFAULT_SETTINGS,tiktok:'https://www.tiktok.com/@kkm.bhumakarsa'}).success,true);
  const legacy = Object.fromEntries(Object.entries(DEFAULT_SETTINGS).filter(([key]) => key !== 'tiktok'));
  assert.equal(Object.hasOwn(settingsSchema.parse(legacy), 'tiktok'), false);
});
test('storage path parser accepts immutable member UUID paths only', () => {
  assert.equal(mediaPathSchema.safeParse('00000000-0000-4000-8000-000000000001/10000000-0000-4000-8000-000000000001.webp').success,true);
  for(const path of ['x/a.webp','../private.pdf','https://evil.test/x','x/a.svg','x/a.pdf?download']) assert.equal(mediaPathSchema.safeParse(path).success,false);
});
test('account requests normalize email and reject unsafe or oversized input', () => {
  assert.deepEqual(accountRequestSchema.parse({ display_name: '  Aisyah Dinda  ', email: '  USER@Example.COM ' }), { display_name: 'Aisyah Dinda', email: 'user@example.com' });
  for (const value of [
    { display_name: '', email: 'user@example.com' },
    { display_name: 'A'.repeat(121), email: 'user@example.com' },
    { display_name: 'Valid', email: 'not-an-email' },
    { display_name: 'Valid', email: 'user@example.com', role: 'owner' },
  ]) assert.equal(accountRequestSchema.safeParse(value).success, false);
});
