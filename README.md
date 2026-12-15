# n8n-nodes-the-face-report

An n8n community node for [The Face Report](https://thefacereport.com/) public style guide and face shape statistics API.

- **Zero runtime dependencies** (`dependencies: {}` — uses n8n's built-in `this.helpers.httpRequest` only)
- **No API key required** — connects directly to The Face Report's public read-only JSON endpoints
- **AI Agent ready** (`usableAsTool: true`)

API documentation: [https://thefacereport.com/developers](https://thefacereport.com/developers)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

1. Go to **Settings > Community Nodes** in your n8n instance.
2. Select **Install**.
3. Enter `n8n-nodes-the-face-report` in **Enter npm package name**.
4. Confirm that you understand the risks of using unverified or community nodes and select **Install**.

No credentials or API keys are required after installation.

## Operations

### 1. Get Style Recommendations
Calls `GET https://thefacereport.com/api/v1/face-shape-styles?shape=<shape>&category=<category>`.

- **Face Shape** *(required)*: `oval`, `round`, `square`, `heart`, `diamond`, `oblong`
- **Category** *(required)*: `all` (default), `eyewear`, `hairstyles`, `beards`
- **Returns:** Shape description, published study share, canonical guide URL, and the requested recommendation sections (`eyewear`, `hairstyles`, `beards`).

### 2. Get Face Shape Statistics
Calls `GET https://thefacereport.com/api/v1/face-shape-stats`.

- **Returns:** Published aggregate face shape counts across all six shapes (`2,048,842` analyses, 1 August to 31 October 2026), study window, caveat note, and citation URL.

## Example Usage

### Example 1: Look Up Eyewear Recommendations for an Oval Face

**Node configuration:**
- **Operation:** `Get Style Recommendations`
- **Face Shape:** `Oval`
- **Category:** `Eyewear`

**Sample output:**
```json
{
  "shape": "oval",
  "label": "Oval",
  "description": "Balanced proportions with a slightly narrower forehead and jaw compared to cheekbones. Considered the most versatile face shape.",
  "share": {
    "percent": 49,
    "analyses": 1003805
  },
  "guide": "https://thefacereport.com/guides/glasses-for-oval-face",
  "eyewear": {
    "best": ["Rectangular", "Aviator", "Cat-eye", "Round"],
    "avoid": ["Oversized frames that swallow your balanced proportions"],
    "why": "Balanced proportions carry almost any frame - pick for personality, keep the frame as wide as your face.",
    "guide": "https://thefacereport.com/guides/glasses-for-oval-face"
  }
}
```

### Example 2: Retrieve Published Face Shape Distribution Statistics

**Node configuration:**
- **Operation:** `Get Face Shape Statistics`

**Sample output:**
```json
{
  "totalAnalyses": 2048842,
  "from": "2026-08-01",
  "to": "2026-10-31",
  "range": "1 August to 31 October 2026",
  "source": "https://thefacereport.com/guides/face-shape-statistics",
  "shapes": [
    { "shape": "oval", "label": "Oval", "percent": 49, "analyses": 1003805 },
    { "shape": "oblong", "label": "Oblong", "percent": 14.5, "analyses": 296546 },
    { "shape": "square", "label": "Square", "percent": 14.3, "analyses": 291996 },
    { "shape": "round", "label": "Round", "percent": 9.9, "analyses": 203369 },
    { "shape": "heart", "label": "Heart", "percent": 6.9, "analyses": 142197 },
    { "shape": "diamond", "label": "Diamond", "percent": 5.4, "analyses": 110929 }
  ]
}
```

## Compatibility

Tested with n8n v1.x+ (`n8nNodesApiVersion: 1`, Node.js >= 18.17.0).

## Resources

- [The Face Report Developer Docs](https://thefacereport.com/developers)
- [Face Shape Statistics Study](https://thefacereport.com/guides/face-shape-statistics)
- [Eyewear by Face Shape Guide](https://thefacereport.com/guides/glasses-for-face-shape)

## License

MIT
