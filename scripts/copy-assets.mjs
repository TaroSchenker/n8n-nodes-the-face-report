import { copyFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'nodes', 'TheFaceReport');
const distDir = path.join(root, 'dist', 'nodes', 'TheFaceReport');

mkdirSync(distDir, { recursive: true });
for (const file of ['theFaceReport.svg', 'theFaceReport.dark.svg', 'TheFaceReport.node.json']) {
	copyFileSync(path.join(srcDir, file), path.join(distDir, file));
}
