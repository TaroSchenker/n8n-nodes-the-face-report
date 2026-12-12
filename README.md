# n8n-nodes-the-face-report

Official n8n community node for [The Face Report](https://thefacereport.com/) public style guide and face shape statistics API.

- **Zero runtime dependencies** (`dependencies: {}` - uses n8n's built-in `this.helpers.httpRequest` only)
- **No API key required** - connects directly to The Face Report's public read-only JSON endpoints
- **AI Agent ready** (`usableAsTool: true`)

API documentation: [https://thefacereport.com/developers](https://thefacereport.com/developers)

## Operations

### 1. Get Style Recommendations
Calls `GET https://thefacereport.com/api/v1/face-shape-styles?shape=<shape>&category=<category>`.

- **Face Shape:** `oval`, `round`, `square`, `heart`, `diamond`, `oblong`
- **Category:** `all` (default), `eyewear`, `hairstyles`, `beards`
- **Returns:** Shape description, published study share, canonical guide URL, and the requested recommendation sections (`eyewear`, `hairstyles`, `beards`).

### 2. Get Face Shape Statistics
Calls `GET https://thefacereport.com/api/v1/face-shape-stats`.

- **Returns:** Published aggregate face shape counts across all six shapes, total analyses denominator, dated study window, caveat note, and citation URL.

## Local Development & Verification

```bash
npm install
npm run build
npm test
npm run test:live   # Also verifies live production responses from thefacereport.com
```

## Publishing & n8n Verified Community Node Submission Steps

To list `n8n-nodes-the-face-report` on `n8n.io/integrations`:

1. **Create Public GitHub Repository:**
   - Create a dedicated public repository (for example `https://github.com/TaroSchenker/n8n-nodes-the-face-report`) and copy the contents of this folder to the repository root.
   - Verify `repository.url` in `package.json` matches the public GitHub repo URL.
2. **Configure npm Granular Access Token:**
   - Create an npm granular access token with publish permission for `n8n-nodes-the-face-report` and save it as GitHub Actions secret `NPM_TOKEN`.
3. **Publish with npm Provenance:**
   - Create a GitHub Release (`v1.0.0`) or manually run the **Publish n8n Community Node** workflow (`.github/workflows/publish.yml`).
   - Confirm the package appears on `https://www.npmjs.com/package/n8n-nodes-the-face-report` with the verified **Provenance** badge, `dependencies: {}`, and `homepage: https://thefacereport.com/developers`.
4. **Submit to n8n Creator Portal:**
   - Open [https://creators.n8n.io/nodes](https://creators.n8n.io/nodes) and submit package name `n8n-nodes-the-face-report`.
   - Confirm automated compliance checks pass (MIT license, zero runtime dependencies, `n8n-community-node-package` keyword, built-in `httpRequest`, npm provenance).
   - Once approved, verify the auto-generated integration page at `https://n8n.io/integrations/the-face-report/`.

## License

MIT
