import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bindExampleShortlist } from "../components/example-shortlist-dom.ts";

const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const component = readFileSync(new URL("../components/ExampleShortlist.tsx", import.meta.url), "utf8");
const buttonMarkup = [...page.matchAll(/<button[^>]*data-example-shortlist="([^"]+)"[^>]*>/g)];
class Button extends EventTarget {
  constructor(id) { super(); this.dataset = { exampleShortlist: id }; this.disabled = true; this.attrs = new Map([["aria-pressed", "false"]]); }
  setAttribute(key, value) { this.attrs.set(key, value); }
  click() { if (!this.disabled) this.dispatchEvent(new Event("click")); }
}
function fixture(ids = buttonMarkup.map(match => match[1])) {
  const buttons = ids.map(id => new Button(id)), clear = new Button(), status = { textContent: "" };
  const window = new EventTarget();
  const root = {
    ownerDocument: { defaultView: window },
    querySelectorAll: () => buttons,
    querySelector: selector => selector === "[data-shortlist-status]" ? status : clear,
  };
  return { root, buttons, clear, status, window };
}
test("actual home markup has exactly three initially disabled, labeled toggle controls inside the client wrapper", () => {
  assert.deepEqual(buttonMarkup.map(match => match[1]), ["listing", "profile", "transformation"]);
  assert.ok(buttonMarkup.every(match => /aria-pressed="false"/.test(match[0]) && / disabled>/.test(match[0])));
  assert.match(page, /<ExampleShortlist>\s*<section className="cards"/);
  assert.match(component, /bindExampleShortlist\(root\)/);
  assert.match(component, /data-shortlist-clear disabled/);
  assert.match(component, /No account, browser storage, or live property is involved/);
});
test("real listener binding selects, independently deselects, clears and leaves no state after unmount", () => {
  const f = fixture(); const cleanup = bindExampleShortlist(f.root);
  const { buttons: [listing, profile, transformation], status, clear } = f;
  assert.equal(clear.disabled, true);
  assert.equal(listing.disabled, false);
  listing.click(); profile.click();
  assert.equal(listing.attrs.get("aria-pressed"), "true");
  assert.equal(profile.attrs.get("aria-pressed"), "true");
  assert.equal(transformation.attrs.get("aria-pressed"), "false");
  assert.match(status.textContent, /Selected 2 of 3: Modern Villa \(example\); Founding profile template/);
  listing.click(); assert.equal(listing.attrs.get("aria-pressed"), "false");
  assert.match(status.textContent, /Selected 1 of 3: Founding profile template/);
  clear.click(); assert.equal(profile.attrs.get("aria-pressed"), "false"); assert.equal(clear.disabled, true);
  transformation.click(); assert.match(status.textContent, /From dated to destination \(example\)/);
  cleanup(); transformation.click();
  assert.equal(transformation.disabled, true); assert.equal(status.textContent, "No examples selected.");
  const remount = bindExampleShortlist(f.root); assert.equal(clear.disabled, true); remount();
});
test("invalid markup fails closed without enabling any control", () => {
  for (const ids of [["listing", "profile"], ["listing", "profile", "unknown"], ["listing", "listing", "transformation"]]) {
    const f = fixture(ids); bindExampleShortlist(f.root);
    assert.ok(f.buttons.every(button => button.disabled));
    assert.equal(f.clear.disabled, true); assert.equal(f.status.textContent, "Example shortlist unavailable.");
  }
});

test("pagehide clears a bfcache-retained document and cleanup detaches the lifecycle listener", () => {
  const f = fixture();
  const stop = bindExampleShortlist(f.root);
  f.buttons[0].click();
  assert.match(f.status.textContent, /Selected 1 of 3/);
  const hidden = Object.assign(new Event("pagehide"), { persisted: true });
  const shown = Object.assign(new Event("pageshow"), { persisted: true });
  f.window.dispatchEvent(hidden);
  f.window.dispatchEvent(shown);
  assert.equal(f.status.textContent, "No examples selected.");
  assert.equal(f.buttons[0].attrs.get("aria-pressed"), "false");
  assert.equal(f.clear.disabled, true);
  f.buttons[1].click();
  f.window.dispatchEvent(hidden);
  assert.equal(f.status.textContent, "No examples selected.");
  stop();
  // A stale lifecycle listener would overwrite this marker after teardown.
  f.status.textContent = "unmounted";
  f.window.dispatchEvent(hidden);
  assert.equal(f.status.textContent, "unmounted");
});
