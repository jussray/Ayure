import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('match route does not persist a search-derived cookie', () => {
  const route = source('app/api/match/route.ts');
  assert.doesNotMatch(route, /cookies\.set\(|ayure_intent/);
  assert.match(route, /Cache-Control.*no-store/);
});

test('informational sources are exact approved links, never inventory or affiliate data', async () => {
  const { publicDiscoverySources } = await import('../lib/ayure/source-policy.ts');
  const expected = [
    'https://www.hud.gov/helping-americans/homes-for-sale',
    'https://www.census.gov/programs-surveys/acs/data/data-via-api.html',
    'https://www.visitpa.com/stay/',
  ];
  assert.deepEqual(publicDiscoverySources.map(s => s.href), expected);
  assert.ok(publicDiscoverySources.some(s => s.category === 'Hotels & stays'));
  for (const entry of publicDiscoverySources) {
    assert.equal(entry.mode, 'directory-link-only');
    assert.equal(entry.checkedOn, '2026-12-29');
    assert.equal(entry.inventory, false);
    assert.equal(entry.booking, false);
    assert.equal(entry.commission, false);
    assert.equal(entry.ingestion, false);
    assert.equal(new URL(entry.href).search, '');
  }
  const component = source('components/DiscoveryDirectory.tsx');
  assert.match(component, /noopener noreferrer/);
  assert.doesNotMatch(component, /fetch\(|<img|<iframe|affiliateId/);
});

test('search discovery documents describe actual capabilities and canonical pages', () => {
  assert.match(source('app/robots.ts'), /https:\/\/www\.ayure\.us\/sitemap\.xml/);
  assert.match(source('app/robots.ts'), /\/api\//);
  const sitemap = source('app/sitemap.ts');
  assert.match(sitemap, /https:\/\/www\.ayure\.us/);
  assert.match(sitemap, /\/join/);
  assert.doesNotMatch(sitemap, /\/api\//);
  const llms = source('public/llms.txt');
  assert.match(llms, /examples/i);
  assert.match(llms, /no live inventory/i);
  assert.match(llms, /no live availability/i);
  assert.match(llms, /no booking/i);
  assert.match(source('app/page.tsx'), /<DiscoveryDirectory\s*\/>/);
  assert.match(source('app/page.tsx'), /"@type": "WebSite"/);
  assert.doesNotMatch(source('app/page.tsx'), /"@type": "(?:Offer|AggregateRating|Product)"/);
});
