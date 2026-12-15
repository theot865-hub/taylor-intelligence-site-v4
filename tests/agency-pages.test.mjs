import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const file = path => new URL('..' + path, import.meta.url);
const html = route => readFileSync(file(route + 'index.html'), 'utf8');
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const routes = ['/', '/distribution/', '/software/overview/', '/principles/'];

test('all agency pages load the shared dark theme and controllable desktop wave', () => {
  for (const route of [...routes, '/websites/', '/marketing/']) {
    const page = html(route);
    assert.match(page, /href="\/mobile\.min\.css[^"]*"[\s\S]*href="\/agency-theme\.min\.css/, route);
    for (const id of ['terrain-gl', 'terrain-bg']) {
      assert.equal(page.split('id="' + id + '"').length, 2, route);
    }
    assert.match(page, /src="\/terrain\.min\.js/, route);
    assert.match(page, /<button class="terrain-toggle"/, route);
  }
});

test('the four agency pages share one menu, audiences and contact destinations', () => {
  const sitemap = readFileSync(file('/sitemap.xml'), 'utf8');
  for (const route of routes) {
    const page = html(route);
    assert.ok(sitemap.includes('<loc>https://taylorintelligence.ai' + route + '</loc>'), route);
    const menu = page.match(/<nav id="top-nav"[^>]*>([\s\S]+?)<\/nav>/)[1];
    assert.equal(text(menu), 'Distributors Manufacturers Team Principles Talk to us', route);
    const footer = page.match(/<footer\b[\s\S]+?<\/footer>/)[0];
    assert.match(text(footer), /AI agents for manufacturers and wholesale distributors\./);
    assert.match(text(footer), /Who we work with Distributors Manufacturers/);
    for (const [, href] of page.matchAll(/<a\b[^>]* href="([/#][^"]*)"/g)) {
      const [path, id] = href.split('#');
      assert.ok(routes.includes(path || route) || path === '/distribution/demo/', route + ' ' + href);
      if (id) assert.ok(html(path || route).includes('id="' + id + '"'), route + ' ' + href);
    }
  }
});

test('paused offers are absent from the homepage and proof is available once per section', () => {
  const home = html('/');
  assert.doesNotMatch(home, /id="(?:marketing|websites)"|buy\.stripe\.com|href="\/(?:marketing|websites)\//);
  assert.match(home, /href="\/distribution\/#guarantee"/);
  assert.match(home, /instagram\.com/);
  for (const id of ['clients','credentials']) {
    assert.equal(home.split('id="' + id + '"').length, 2);
  }
  assert.match(home, /<details data-section="clients">/);
});

test('the opening links the distributor promise to its measurement terms before the demo', () => {
  const hero = html('/').match(/<header class="automotive-hero">([\s\S]*?)<button [^>]*id="film"/)[1];
  const promise = hero.match(/<a class="hero-guarantee" href="\/distribution\/#guarantee">([\s\S]*?)<\/a>/)[1];
  assert.equal(text(promise), 'Distributor guarantee We add 1 point to your gross margin in 60 days or you don’t pay.');
  assert.match(html('/distribution/'), /id="guarantee"/);
});

test('both mobile issuer marks lead to the existing course records', () => {
  const hero = html('/').match(/<div class="automotive-hero-copy">([\s\S]*?)<section class="course-credentials"/)[1];
  const link = hero.match(/<a class="course-link" href="#credentials">([\s\S]*?)<\/a>/)[1];
  assert.match(link, /Course credentials/);
  for (const issuer of ['aws', 'ibm']) {
    const path = '/assets/brands/' + issuer + '-course.png';
    assert.ok(link.includes('src="' + path + '" alt="' + issuer.toUpperCase() + '"'));
    assert.ok(statSync(file(path)).size > 0);
  }
});

test('mobile course list uses the existing personal credentials without a disclosure', () => {
  const home = html('/');
  assert.doesNotMatch(home, /<details[^>]*data-section="credentials"/);
  assert.match(home, /class="mobile-only credentials-heading">Theo’s course credentials/);
  assert.match(home, /class="team-members"[\s\S]+class="team-background"[\s\S]+id="start"/);
  for (const issuer of ['aws', 'ibm']) {
    assert.ok(home.includes('<li data-issuer="' + issuer + '">'));
    assert.ok(home.includes('<a data-issuer="' + issuer + '" href="https://coursera.org/verify/'));
  }
  assert.match(home, /class="academy-link"[^<]*<a href="https:\/\/academy\.claude\.com\/verify\//);
});

test('the distributor offer includes an illustrative recording and interactive demo', () => {
  const page = html('/distribution/');
  assert.match(page, /Illustrative demo with fictional data/);
  assert.match(page, /<video controls playsinline preload="none"/);
  assert.match(page, /href="\/distribution\/demo\/"/);
  const demo = html('/distribution/demo/');
  for (const asset of ['poster.png', 'demo.mp4', 'demo.css', 'demo.js']) {
    const path = '/distribution/demo/' + asset;
    assert.ok((page + demo).includes(path), path);
    assert.ok(statSync(file(path)).size > 0, path);
  }
});

test('homepage uses one on-demand film with a poster and two web sizes', () => {
  const home = html('/');
  assert.equal(home.match(/id="film"/g)?.length, 1);
  assert.match(home, /<button [^>]*id="film"[^>]*aria-controls="film-player"/);
  const film = home.match(/<dialog id="film-player"[^>]*>([\s\S]*?)<\/dialog>/)[1];
  assert.match(film, /<video controls playsinline preload="none"/);
  assert.doesNotMatch(film, /autoplay|muted|loop/);
  const poster = film.match(/poster="([^"]+)"/)[1];
  assert.ok(statSync(file(poster)).size > 0);
  assert.ok(home.includes('<img src="' + poster + '"'));
  const sources = [...film.matchAll(/<source src="([^"]+)"([^>]*)>/g)];
  assert.equal(sources.length, 2);
  assert.match(sources[0][2], /media="\(max-width: 1100px\)"/);
  assert.doesNotMatch(sources[1][2], /media=/);
  for (const [, path] of sources) {
    const bytes = statSync(file(path)).size;
    assert.ok(bytes > 0 && bytes < 25 * 1024 ** 2, path);
  }
  assert.equal(sources[0][1], '/media/video/agaas-09-mobile.mp4');
  assert.equal(sources[1][1], '/media/video/agaas-08-1080.mp4');
  assert.ok(statSync(file(sources[0][2].match(/data-poster="([^"]+)"/)[1])).size > 0);
});

test('phone directory links to both audiences and keeps the original sections reachable', () => {
  const content = html('/');
  const footer = content.match(/<footer[\s\S]*?<\/footer>/)[0];
  for (const target of ['/distribution/', '/software/overview/', '#software', '/#studio', '#credentials', '/principles/', '#start']) {
    assert.ok(footer.includes('href="' + target + '"'), target);
  }
  assert.match(content, /class="home-return" href="#main-content"/);
  for (const illustration of ['warehouse','factory']) {
    assert.ok(statSync(file('/assets/services/' + illustration + '.svg')).size > 0);
  }
});
