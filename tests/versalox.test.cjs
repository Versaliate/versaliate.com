const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const origin = 'https://www.versaliate.com';
const game = 'https://versaliate.itch.io/versalox';
const pages = [];
for (const dir of ['', 'en/', 'de/', 'fr/', 'es/', 'pt-br/']) {
  for (const kind of ['index', 'development', 'codex']) {
    if (dir === 'en/' && kind === 'development') continue;
    const file = dir + kind + '.html';
    const prefix = '/' + (dir === 'en/' ? '' : dir);
    const canonical = origin + prefix + (kind === 'index' ? '' : kind + '.html');
    const html = read(file);
    pages.push({ file, prefix, kind, canonical, html });
  }
}

const attrs = tag => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gs)].map(m => [m[1], m[3]]));
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const anchors = html => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
  .map(m => ({ ...attrs(m[1]), text: text(m[2]) }));
const portfolio = /\b(?:Versari|Verscalior|Versaldria|Versalvia|portfolio|games-section|games-layout|game-card|game-list|navGames|gamesTitle|gamesKicker|gamesCopy|visitItch)\b|#(?:games|portfolio)\b/i;
const publisherTitles = /Independent Games|Unabhängige Spiele|Jeux indépendants|Juegos independientes|Jogos independentes|(?:About|Über|Acerca de|À propos de|Sobre a) Versaliate/i;

function checkFocus(file, contents) {
  const other = contents.match(portfolio) || contents.match(publisherTitles);
  assert.ok(!other, file + ': stale publisher content ' + other?.[0]);
  for (const [url] of contents.matchAll(/https?:\/\/(?:[\w.-]+\.)?itch\.io(?:\/[^"'<>\s]*)?/gi)) {
    const target = new URL(url);
    assert.equal(target.origin + target.pathname.replace(/\/$/, ''), game, file + ': ' + url);
  }
}

test('all 17 game pages lead to the Versalox prototype, never a portfolio or another game', () => {
  assert.equal(pages.length, 17);
  const scripts = new Set();
  for (const { file, html, canonical, kind, prefix } of pages) {
    checkFocus(file, html);
    const downloads = anchors(html).map(a => new URL(a.href, canonical))
      .filter(url => /(^|\.)itch\.io$/i.test(url.hostname));
    assert.equal(downloads.length,kind === 'codex' ? 0 : 1, file + ': historical build only in download section');
    assert.ok(anchors(html).some(a=>a.href===prefix+'#prototype'),file+': missing download section link');
    for (const url of downloads) {
      assert.equal(url.origin + url.pathname.replace(/\/$/, ''), game, file + ': ' + url.href);
    }
    for (const m of html.matchAll(/<script\b[^>]*>/gi)) {
      const src = attrs(m[0]).src;
      if (!src) continue;
      const url = new URL(src, canonical);
      if (url.origin === origin) scripts.add(url.pathname.slice(1));
    }
  }
  // A stale localizer can silently put the old title and links back after load.
  for (const script of scripts) {
    checkFocus(script, read(script));
  }
});

test('each main header identifies the game and links its localized prototype, development, codex and books', () => {
  for (const { file, prefix, canonical, html } of pages) {
    const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i)?.[1];
    assert.ok(header, file);
    const nav = header.match(/<nav\b[^>]*class=["'][^"']*\bprimary-nav\b[^"']*["'][^>]*>([\s\S]*?)<\/nav>/i)?.[1];
    assert.ok(nav, file + ': primary navigation');
    assert.match(text(header), /\bVersalox\b/i, file + ': game name in header');
    const links = anchors(header).map(a => new URL(a.href, canonical));
    for (const target of links) {
      assert.equal(target.origin, origin, file + ': ' + target.href);
      assert.ok([prefix, prefix + 'codex.html', prefix + 'development.html'].includes(target.pathname),
        file + ': navigation left its language or the game site at ' + target.pathname);
      if (target.hash) {
        const filename = target.pathname.endsWith('/') ? target.pathname + 'index.html' : target.pathname;
        const id = target.hash.slice(1).split('?')[0];
        assert.ok(read(filename.slice(1)).includes('id="' + id + '"'), file + ': missing ' + target.href);
      }
    }
    assert.ok(links.some(url => url.pathname === prefix && url.hash === '#prototype'), file + ': prototype');
    assert.ok(links.some(url => url.pathname === prefix + 'development.html' ||
      (url.pathname === prefix && url.hash === '#development')), file + ': development');
    assert.ok(links.some(url => url.pathname === prefix + 'codex.html'), file + ': codex');
    assert.ok(links.some(url => url.hash === '#system-paper'), file + ': library');
  }
});

test('localized titles, search snippets, social previews and structured data describe Versalox', () => {
  for (const { file, html, canonical, kind } of pages) {
    const head = html.match(/<head>([\s\S]*?)<\/head>/i)[1];
    const titles = [...head.matchAll(/<title>([^<]*)<\/title>/gi)].map(m => m[1]);
    assert.equal(titles.length, 1, file);
    assert.match(titles[0], /\bVersalox\b/i, file);
    const meta = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0]));
    function get(key) {
      const matches = meta.filter(m => (m.property || m.name) === key);
      assert.equal(matches.length, 1, file + ': ' + key);
      return matches[0].content;
    }
    const description = get('description');
    assert.match(description, /\bVersalox\b/i, file);
    for (const key of ['og', 'twitter']) {
      assert.equal(get(key + ':title'), titles[0], file + ': ' + key);
      assert.equal(get(key + ':description'), description, file + ': ' + key);
    }
    const schema = JSON.parse(head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)[1]);
    assert.equal(schema.url, canonical, file);
    assert.equal(schema.inLanguage, attrs(html.match(/<html\b[^>]*>/i)[0]).lang, file);
    assert.match(schema.name, /\bVersalox\b/i, file);
    if (kind === 'index') {
      assert.equal(schema['@type'], 'VideoGame', file);
      assert.equal(schema.name, 'Versalox', file);
      assert.equal(schema.sameAs, game, file);
    } else {
      assert.equal(schema.description, description, file);
      if (kind === 'development') assert.equal(schema.about.name, 'Versalox', file);
    }
  }
});
