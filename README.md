# archerlog

A codebase to explore the [SSB](https://scuttlebutt.nz/) ecosystem.

An app targeted at creating community within San Francisco Archers.

See the deployed version at <http://archerlog.com>.

## Private sandbox preview

Use the checked-in frontend dependencies (the legacy build relies on this
vendored tree). From the repository root, run
`(cd ssb-browser-demo && npm test && npm run build)`.

In a separate runtime directory, install
`npm install ssb-server@15.3.0 ssb-partial-replication@3.0.1 ssb-tunnel@2.0.0`.
Create a fresh private SSB data directory with a `node_modules` subdirectory
and symlink the two installed plugins into it. Launch the server from the
runtime directory with `ssb_config` set to the absolute path to
`scripts/preview-ssb.json` and run
`node node_modules/ssb-server/bin.js start -- --path /absolute/preview-data`.
The SSB server generates a separate preview identity. The config binds both
backend listeners to loopback and disables gossip connections.

From the repository root, run `node scripts/preview.cjs` with
`ARCHERLOG_PREVIEW_KEY` set to the base64 public key printed by the backend
(omit the `.ed25519` suffix). Forward port 4321 through a private HTTPS
gateway that supports WebSocket upgrades. The preview supplies the matching
peer during onboarding and forwards only the SSB WebSocket endpoint; it does
not start the shell, log server, or production posting scripts. Do not use
production keys or private data for this preview.

## License

MIT (see [LICENSE](LICENSE)) for the code in this repository, except `ssb-browser-demo/`, which keeps its own license (see `ssb-browser-demo/LICENSE`), and the third-party packages under `ssb-browser-demo/node_modules/`, which keep theirs.
