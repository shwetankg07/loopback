import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { normalize, sameOutput, encodeShare, decodeShare } from './judge.ts'

test('output compare ignores CRLF, trailing spaces and trailing blank lines', () => {
  assert.ok(sameOutput('1 2\n3\n', '1 2   \r\n3\r\n\n\n'))
  assert.ok(sameOutput('', '\n'))
  assert.ok(!sameOutput('1 2', '1  2'), 'inner whitespace still matters')
  assert.ok(!sameOutput('a\n\nb', 'a\nb'), 'inner blank lines still matter')
  assert.ok(!sameOutput('5', ' 5'), 'leading space still matters')
  assert.equal(normalize('x \n y \n'), 'x\n y')
})

test('share link round-trips unicode, big code and empty tests', async () => {
  const state = {
    lang: 'cpp',
    code: '#include <bits/stdc++.h>\n// नमस्ते 🚀\n' + 'int x;\n'.repeat(3000),
    tests: [{ input: '2 3\n', expected: '5' }, { input: '', expected: '' }],
  }
  const hash = await encodeShare(state)
  assert.match(hash, /^[A-Za-z0-9_-]+$/, 'hash is url-safe')
  assert.ok(hash.length < 2000, `repetitive code compresses (${hash.length} chars)`)
  assert.deepEqual(await decodeShare(hash), state)
  assert.equal(await decodeShare('not-a-valid-share'), null)
})

const validShare = { lang: 'js', code: 'print(input())', tests: [{ input: 'hello', expected: 'hello' }] }
const invalidShares: [string, unknown][] = [
  ['missing tests', { lang: 'js', code: '' }],
  ['tests as a string', { ...validShare, tests: 'hello' }],
  ['numeric input', { ...validShare, tests: [{ input: 42, expected: '' }] }],
  ['missing code', { lang: 'js', tests: [] }],
  ['null payload', null],
  ['array payload', []],
  ['string payload', 'hello'],
  ['number payload', 42],
  ['boolean payload', true],
  ['missing language', { code: '', tests: [] }],
  ['numeric language', { ...validShare, lang: 42 }],
  ['numeric code', { ...validShare, code: 42 }],
  ['null tests', { ...validShare, tests: null }],
  ['object tests', { ...validShare, tests: {} }],
  ['null test', { ...validShare, tests: [null] }],
  ['array test', { ...validShare, tests: [[]] }],
  ['string test', { ...validShare, tests: ['hello'] }],
  ['missing input', { ...validShare, tests: [{ expected: '' }] }],
  ['missing expected output', { ...validShare, tests: [{ input: '' }] }],
  ['numeric expected output', { ...validShare, tests: [{ input: '', expected: 42 }] }],
  ['invalid test after a valid test', { ...validShare, tests: [...validShare.tests, { input: 42, expected: '' }] }],
]

for (const [name, payload] of invalidShares) {
  test(`share link rejects ${name}`, async () => {
    const hash = deflateRawSync(JSON.stringify(payload)).toString('base64url')
    assert.equal(await decodeShare(hash), null)
  })
}

test('share link accepts empty code, no tests, and extra fields', async () => {
  const state = { lang: 'js', code: '', tests: [], version: 1 }
  assert.deepEqual(await decodeShare(await encodeShare(state)), state)
})

test('share link round-trips 10^5 random numbers without exceeding call stack', async () => {
  let seed = 123456789
  const nums: number[] = []
  for (let i = 0; i < 100_000; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    nums.push(seed)
  }
  const state = {
    lang: 'cpp',
    code: 'int main() { return 0; }',
    tests: [{ input: nums.join(' '), expected: '0' }],
  }
  const hash = await encodeShare(state)
  assert.match(hash, /^[A-Za-z0-9_-]+$/, 'hash is url-safe')
  assert.ok(hash.length > 32768, `payload compresses to >32k chars (${hash.length})`)
  assert.deepEqual(await decodeShare(hash), state)
})
