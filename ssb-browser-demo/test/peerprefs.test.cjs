const { test } = require('node:test')
const assert = require('node:assert/strict')
const key = 'A'.repeat(43) + '='

function load(window) {
  delete require.cache[require.resolve('../peerprefs')]
  global.window = window
  try { return require('../peerprefs') }
  finally { delete global.window }
}

test('normal builds retain the existing peer configuration', () => {
  assert.deepEqual(load(undefined), require('../defaultprefs.json'))
})

for (const [protocol, expected] of [['https:', 'wss:'], ['http:', 'ws:']]) {
  test('preview uses the same origin over ' + expected, () => {
    const prefs = load({ archerlogPreviewKey: key, location: { protocol, host: 'preview.example:4321' } })
    assert.equal(prefs.suggestPeers[0].address, expected + '//preview.example:4321/ssb~shs:' + key)
    assert.equal(prefs.suggestFollows[0].key, '@' + key + '.ed25519')
  })
}
