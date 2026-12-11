'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const protectedFiles = {
  "landing.html": "1ef1346a8eb202eb448c01b814c0c01147ae60c66eb274dc6ed3334fa06f1c9d",
  "css/styles.css": "2afe2c2cc5b3635dc621da72eee1a52c1e468501eb12db7f1f5a7ab7e479d058",
  "js/cursor-dots.js": "e5b54d7ac6076e97b9e70a4162d1c7d461f44ce296535f9caa8d285ba76cb280",
  "assets/logo.png": "3a07d633277ad9be79fd3ed881af187f96b470a8260e7abc5a81ae0af2fa9a08",
  "assets/logo.svg": "c02f1bf8f3d01296e17751d162e83d1c7d3e9548848640338a5d323c755a8ec9",
  "assets/eye.svg": "f74801b6d44e2eed820ef4b8c817f6a99ba730ef2298119e916f522a22c1b0da",
  "assets/avengers_endgame.mp3": "73f60bd2183b8113cc60447e17beebf51ed77c98ae4cca84ef70a0c7df005675"
};
test('original cinematic styles, standalone landing shell and visual/audio assets remain unchanged', () => {
  for (const [name, hash] of Object.entries(protectedFiles)) {
    let content = fs.readFileSync(name);
    if (/\.(html|css|js|svg)$/.test(name)) content = Buffer.from(content.toString('utf8').replace(/\r\n/g, '\n'));
    assert.equal(crypto.createHash('sha256').update(content).digest('hex'), hash, name);
  }
});

test('semiconductor copy and gate changes preserve the complete card rendering and cinematic timeline', () => {
  const source = fs.readFileSync('js/intro.js', 'utf8').replace(/\r\n/g, '\n');
  const printing = source.slice(source.indexOf('  function buildDOM()'), source.indexOf('  function finishIntro()'));
  assert.equal(crypto.createHash('sha256').update(printing).digest('hex'), fs.readFileSync('tests/intro-printing.sha256', 'utf8').trim());
});
