const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const source = fs.readFileSync(path.join(__dirname, '../assets/tracking.js'), 'utf8');

function runTracking(initialChoice = null, lateFooter = false) {
  const handlers = {};
  const scripts = [];
  const stored = new Map(initialChoice ? [['neohome-analytics-consent-v1', initialChoice]] : []);
  let panel;
  let manage;
  let reloads = 0;
  let footerReady = !lateFooter;
  let footerObserver;

  const document = {
    readyState: 'loading',
    head: { appendChild(node) { if (node.src) scripts.push(node); } },
    body: { appendChild(node) { panel = node; } },
    addEventListener(name, callback) { handlers[name] = callback; },
    createElement(tag) {
      return {
        tag,
        dataset: {},
        setAttribute() {},
        addEventListener(name, callback) { this[name] = callback; },
        remove() { panel = null; }
      };
    },
    querySelector(selector) {
      if (selector === '#neo-analytics-choice') return panel;
      if (selector === 'footer') return footerReady ? { appendChild(node) { manage = node; } } : null;
      if (selector === '#neo-analytics-manage') return manage;
      if (selector === '#quoteDetails') return { value: 'Sala: luzes' };
      return null;
    }
  };
  const context = {
    window: {}, document, URL, Date,
    Element: class {},
    MutationObserver: class {
      constructor(callback) { this.callback = callback; footerObserver = this; }
      observe() {}
      disconnect() { this.disconnected = true; }
    },
    location: { href: 'https://neoautomacao.com.br/', reload() { reloads++; } },
    localStorage: {
      getItem(key) { return stored.get(key) || null; },
      setItem(key, value) { stored.set(key, value); }
    }
  };

  vm.runInNewContext(source, context);
  handlers.DOMContentLoaded();

  function choose(value) {
    if (!panel) manage.click();
    panel.click({ target: { closest: () => ({ dataset: { choice: value } }) } });
  }

  function clickLink(href) {
    const link = { href };
    const target = new context.Element();
    target.closest = selector => selector === 'a[href]' ? link : null;
    handlers.click({ target });
  }

  function clickQuote() {
    const target = new context.Element();
    target.closest = selector => selector === '#quoteWhatsapp' ? {} : null;
    handlers.click({ target });
  }

  return {
    context, scripts, stored, choose, clickLink, clickQuote,
    mountFooter() { footerReady = true; footerObserver.callback(); },
    get panel() { return panel; },
    get manage() { return manage; },
    get reloads() { return reloads; }
  };
}

test('GTM does not load before consent or after refusal', () => {
  const site = runTracking();
  assert.equal(site.scripts.length, 0);
  assert.ok(site.panel);
  site.clickLink('https://wa.me/5547996830740?text=private');
  assert.equal(site.context.window.dataLayer.filter(item => item.event === 'neo_contact_click').length, 0);
  site.choose('denied');
  assert.equal(site.scripts.length, 0);
});

test('privacy control appears when the React footer renders later', () => {
  const site = runTracking(null, true);
  assert.equal(site.manage, undefined);
  site.mountFooter();
  assert.ok(site.manage);
  site.choose('denied');
  site.manage.click();
  assert.ok(site.panel);
});

test('acceptance loads one container and records contact method without personal data', () => {
  const site = runTracking();
  site.choose('granted');
  assert.equal(site.scripts.length, 1);
  assert.match(site.scripts[0].src, /GTM-WHJQM7JM/);
  site.clickLink('https://wa.me/5547996830740?text=private');
  site.clickLink('tel:+5547996830740');
  site.clickQuote();
  const clicks = site.context.window.dataLayer.filter(item => item.event === 'neo_contact_click');
  assert.deepEqual(Array.from(clicks, item => item.contact_method), ['whatsapp', 'phone', 'whatsapp']);
  assert.equal(JSON.stringify(clicks).includes('5547996830740'), false);
  assert.equal(JSON.stringify(clicks).includes('private'), false);
  site.choose('granted');
  assert.equal(site.scripts.length, 1);
});

test('saved consent loads GTM and revocation reloads without it', () => {
  const site = runTracking('granted');
  assert.equal(site.scripts.length, 1);
  site.choose('denied');
  assert.equal(site.stored.get('neohome-analytics-consent-v1'), 'denied');
  assert.equal(site.reloads, 1);
  assert.equal(runTracking('denied').scripts.length, 0);
});

test('all tracked pages load the shared tracker once and have no direct GA4 tag', () => {
  const root = path.join(__dirname, '..');
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' }).trim().split(/\r?\n/);
  assert.equal(pages.length, 18);
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.equal((html.match(/\/assets\/tracking\.js/g) || []).length, 1, page);
    assert.doesNotMatch(html, /googletagmanager\.com|google-analytics\.com|gtag\s*\(\s*['"]config['"]/i, page);
  }
});
