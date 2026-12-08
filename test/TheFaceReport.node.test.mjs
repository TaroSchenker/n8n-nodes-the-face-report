import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const pkg = JSON.parse(readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));
const { TheFaceReport } = require(
	path.join(PKG_ROOT, 'dist', 'nodes', 'TheFaceReport', 'TheFaceReport.node.js')
);

function createMockContext({ items = [{ json: {} }], params = {}, continueOnFail = false, httpImpl }) {
	const requests = [];
	const ctx = {
		getInputData: () => items,
		getNodeParameter: (name, itemIndex) => {
			const perItem = Array.isArray(params) ? params[itemIndex] : params;
			if (!(name in perItem)) {
				throw new Error(`Missing mock parameter: ${name}`);
			}
			return perItem[name];
		},
		continueOnFail: () => continueOnFail,
		getNode: () => ({
			id: 'test-node-id',
			name: 'The Face Report',
			type: 'n8n-nodes-the-face-report.theFaceReport',
			typeVersion: 1,
			position: [0, 0],
			parameters: {},
		}),
		helpers: {
			httpRequest: async (options) => {
				requests.push(options);
				return httpImpl(options);
			},
		},
	};
	return { ctx, requests };
}

test('package.json satisfies n8n Verified Community Node manifest rules', () => {
	assert.equal(pkg.name, 'n8n-nodes-the-face-report');
	assert.equal(pkg.license, 'MIT');
	assert.equal(pkg.homepage, 'https://thefacereport.com/developers');
	assert.deepEqual(pkg.dependencies, {});
	assert.ok(pkg.keywords.includes('n8n-community-node-package'));
	assert.equal(pkg.n8n.n8nNodesApiVersion, 1);
	assert.deepEqual(pkg.n8n.nodes, ['dist/nodes/TheFaceReport/TheFaceReport.node.js']);
	assert.ok(existsSync(path.join(PKG_ROOT, 'dist/nodes/TheFaceReport/TheFaceReport.node.js')));
	assert.ok(existsSync(path.join(PKG_ROOT, 'dist/nodes/TheFaceReport/theFaceReport.svg')));
	assert.ok(existsSync(path.join(PKG_ROOT, 'dist/nodes/TheFaceReport/TheFaceReport.node.json')));
});

test('getStyleRecommendations calls /api/v1/face-shape-styles with shape and category qs', async () => {
	const node = new TheFaceReport();
	const sampleResponse = {
		shape: 'heart',
		label: 'Heart',
		description: 'Wider forehead tapering toward a narrower chin.',
		guide: 'https://thefacereport.com/guides/glasses-for-heart-face',
		eyewear: {
			best: ['Round', 'Oval', 'Rimless'],
			avoid: ['Top-heavy frames'],
			why: 'Lighter lower-rim frames balance a wider forehead.',
			guide: 'https://thefacereport.com/guides/glasses-for-heart-face',
		},
	};

	const { ctx, requests } = createMockContext({
		params: {
			operation: 'getStyleRecommendations',
			shape: 'heart',
			category: 'eyewear',
		},
		httpImpl: async () => sampleResponse,
	});

	const [output] = await node.execute.call(ctx);
	assert.equal(requests.length, 1);
	assert.equal(requests[0].method, 'GET');
	assert.equal(requests[0].url, 'https://thefacereport.com/api/v1/face-shape-styles');
	assert.deepEqual(requests[0].qs, { shape: 'heart', category: 'eyewear' });
	assert.equal(requests[0].json, true);
	assert.equal(output.length, 1);
	assert.deepEqual(output[0].json, sampleResponse);
	assert.deepEqual(output[0].pairedItem, { item: 0 });
});

test('getFaceShapeStatistics calls /api/v1/face-shape-stats', async () => {
	const node = new TheFaceReport();
	const statsSample = {
		shapes: [{ shape: 'oval', label: 'Oval', percent: 49, analyses: 1003805 }],
		totalAnalyses: 2048842,
		from: '2026-08-01',
		to: '2026-10-31',
		range: '1 August to 31 October 2026',
		source: 'https://thefacereport.com/guides/face-shape-statistics',
		note: 'Shares are of face shape analyses run on The Face Report.',
	};

	const { ctx, requests } = createMockContext({
		params: { operation: 'getFaceShapeStatistics' },
		httpImpl: async () => statsSample,
	});

	const [output] = await node.execute.call(ctx);
	assert.equal(requests.length, 1);
	assert.equal(requests[0].method, 'GET');
	assert.equal(requests[0].url, 'https://thefacereport.com/api/v1/face-shape-stats');
	assert.deepEqual(output[0].json, statsSample);
	assert.deepEqual(output[0].pairedItem, { item: 0 });
});

test('handles API errors with continueOnFail() enabled and throws NodeApiError otherwise', async () => {
	const node = new TheFaceReport();

	const { ctx: softCtx } = createMockContext({
		items: [{ json: { id: 1 } }, { json: { id: 2 } }],
		params: [
			{ operation: 'getStyleRecommendations', shape: 'oval', category: 'all' },
			{ operation: 'getFaceShapeStatistics' },
		],
		continueOnFail: true,
		httpImpl: async (opts) => {
			if (opts.url.endsWith('/face-shape-styles')) {
				throw new Error('Upstream 503');
			}
			return { totalAnalyses: 2048842 };
		},
	});

	const [softOut] = await node.execute.call(softCtx);
	assert.equal(softOut.length, 2);
	assert.equal(softOut[0].json.error, 'Upstream 503');
	assert.deepEqual(softOut[0].pairedItem, { item: 0 });
	assert.equal(softOut[1].json.totalAnalyses, 2048842);
	assert.deepEqual(softOut[1].pairedItem, { item: 1 });

	const { ctx: strictCtx } = createMockContext({
		params: { operation: 'getFaceShapeStatistics' },
		continueOnFail: false,
		httpImpl: async () => {
			throw new Error('Network failure');
		},
	});

	await assert.rejects(() => node.execute.call(strictCtx), (err) => {
		assert.equal(err.name, 'NodeApiError');
		return true;
	});
});

test(
	'live production endpoints match expected response shapes',
	{ skip: process.env.TFR_LIVE_TEST !== '1' },
	async () => {
		const node = new TheFaceReport();
		const liveHttp = async (opts) => {
			const url = new URL(opts.url);
			if (opts.qs) {
				for (const [k, v] of Object.entries(opts.qs)) {
					url.searchParams.set(k, String(v));
				}
			}
			const res = await fetch(url, { headers: opts.headers });
			assert.equal(res.status, 200, `Expected 200 from ${url}`);
			return res.json();
		};

		const { ctx: stylesCtx } = createMockContext({
			params: { operation: 'getStyleRecommendations', shape: 'oval', category: 'all' },
			httpImpl: liveHttp,
		});
		const [stylesOut] = await node.execute.call(stylesCtx);
		assert.equal(stylesOut[0].json.shape, 'oval');
		assert.ok(Array.isArray(stylesOut[0].json.eyewear.best));
		assert.ok(Array.isArray(stylesOut[0].json.hairstyles.women));
		assert.ok(Array.isArray(stylesOut[0].json.beards.best));

		const { ctx: statsCtx } = createMockContext({
			params: { operation: 'getFaceShapeStatistics' },
			httpImpl: liveHttp,
		});
		const [statsOut] = await node.execute.call(statsCtx);
		assert.equal(statsOut[0].json.shapes.length, 6);
		assert.ok(statsOut[0].json.totalAnalyses > 0);
		assert.equal(statsOut[0].json.source, 'https://thefacereport.com/guides/face-shape-statistics');
	}
);
