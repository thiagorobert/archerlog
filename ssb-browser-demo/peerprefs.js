const defaults = require('./defaultprefs.json')
const previewKey = typeof window !== 'undefined' && window.archerlogPreviewKey

if (!previewKey) {
  module.exports = defaults
} else {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const id = '@' + previewKey + '.ed25519'
  module.exports = Object.assign({}, defaults, {
    suggestPeers: [{
      name: 'Archerlog preview',
      type: 'pub',
      address: protocol + '//' + window.location.host + '/ssb~shs:' + previewKey
    }],
    suggestFollows: [{ name: 'Archerlog preview', key: id }]
  })
}
