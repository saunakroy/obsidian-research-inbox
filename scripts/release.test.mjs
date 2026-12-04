import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const script = resolve('scripts/prepare-test-vault.mjs');
async function fixture(t) {
	const root = await mkdtemp(join(tmpdir(), 'research-inbox-package-test-'));
	t.after(() => rm(root, { recursive: true, force: true }));
	await mkdir(join(root, 'dist', '0.1.0'), { recursive: true });
	await mkdir(join(root, 'temp'));
	const assets = {
		'manifest.json': JSON.stringify({ id: 'research-inbox-test', version: '0.1.0' }),
		'main.js': 'module.exports = {};', 'styles.css': '/* test */',
	};
	for (const [name, text] of Object.entries(assets)) {
		await writeFile(join(root, name), text);
		await writeFile(join(root, 'dist', '0.1.0', name), text);
	}
	await writeFile(join(root, 'dist', '0.1.0', 'SHA256SUMS.txt'), Object.entries(assets)
		.map(([name, text]) => `${createHash('sha256').update(text).digest('hex')}  ${name}\n`).join(''));
	const run = (...args) => spawnSync(process.execPath, [script, ...args], {
		cwd: root, encoding: 'utf8', env: { ...process.env, TMPDIR: join(root, 'temp'), TMP: join(root, 'temp'), TEMP: join(root, 'temp') },
	});
	return { root, assets, run, created: () => readdir(join(root, 'temp')) };
}

test('QA vault copies only verified release assets and generates the expected fixtures', async (t) => {
	const f = await fixture(t); const result = f.run('--fixtures');
	assert.equal(result.status, 0, result.stderr);
	const vault = result.stdout.split('\n')[0];
	const plugin = join(vault, '.obsidian', 'plugins', 'research-inbox-test');
	assert.deepEqual((await readdir(plugin)).sort(), ['main.js', 'manifest.json', 'styles.css']);
	for (const [name, text] of Object.entries(f.assets)) assert.equal(await readFile(join(plugin, name), 'utf8'), text);
	assert.equal((await readdir(join(vault, 'Research Inbox', 'Resources'))).length, 60);
	assert.equal((await readdir(join(vault, 'Research Inbox', 'Projects'))).length, 2);
});

test('QA vault rejects a stale build even when manifest ID and version are unchanged', async (t) => {
	const f = await fixture(t); await writeFile(join(f.root, 'main.js'), '// newer local build');
	const result = f.run(); assert.notEqual(result.status, 0); assert.match(result.stderr, /Package is stale: main.js/);
	assert.deepEqual(await f.created(), []);
});

test('QA vault rejects altered packaged assets before creating a vault', async (t) => {
	const f = await fixture(t); await writeFile(join(f.root, 'dist', '0.1.0', 'styles.css'), '/* altered */');
	const result = f.run(); assert.notEqual(result.status, 0); assert.match(result.stderr, /integrity check failed for styles.css/);
	assert.deepEqual(await f.created(), []);
});

test('baseline QA needs no package and installs no plugin', async (t) => {
	const f = await fixture(t); await rm(join(f.root, 'dist'), { recursive: true });
	const result = f.run('--baseline', '--fixtures'); assert.equal(result.status, 0, result.stderr);
	const vault = result.stdout.split('\n')[0];
	assert.deepEqual(JSON.parse(await readFile(join(vault, '.obsidian', 'community-plugins.json'), 'utf8')), []);
	assert.equal((await readdir(join(vault, '.obsidian'))).includes('plugins'), false);
	assert.equal((await readdir(join(vault, 'Research Inbox', 'Resources'))).length, 60);
});

test('unknown QA options are rejected before writing files', async (t) => {
	const f = await fixture(t); const result = f.run('--typo');
	assert.notEqual(result.status, 0); assert.match(result.stderr, /Unknown option/); assert.deepEqual(await f.created(), []);
});

async function packageFixture(t) {
	const f = await fixture(t);
	const manifest = { id: 'research-inbox', name: 'Research Inbox', version: '0.1.0', minAppVersion: '1.14.5',
		author: 'Test author', description: 'Organize research.', isDesktopOnly: true };
	await writeFile(join(f.root, 'manifest.json'), JSON.stringify(manifest));
	await writeFile(join(f.root, 'package.json'), JSON.stringify({ version: '0.1.0' }));
	await writeFile(join(f.root, 'versions.json'), JSON.stringify({ '0.1.0': '1.14.5' }));
	await rm(join(f.root, 'dist'), { recursive: true });
	const run = (...args) => spawnSync(process.execPath, [resolve('scripts/package-release.mjs'), ...args], {
		cwd: f.root, encoding: 'utf8', env: { ...process.env, GITHUB_REF_TYPE: 'tag', GITHUB_REF_NAME: '0.1.0' },
	});
	return { ...f, manifest, run };
}

test('community package contains only release assets and matching checksums', async (t) => {
	const f = await packageFixture(t);
	await writeFile(join(f.root, 'AGENTS.md'), 'Do not publish');
	await writeFile(join(f.root, 'data.json'), '{"private":true}');
	await mkdir(join(f.root, 'screenshots'));
	await writeFile(join(f.root, 'screenshots', 'private.png'), 'Do not publish');
	const result = f.run('--community'); assert.equal(result.status, 0, result.stderr);
	const output = join(f.root, 'dist', '0.1.0');
	const listing = spawnSync('unzip', ['-Z1', join(output, 'research-inbox-0.1.0.zip')], { encoding: 'utf8' });
	assert.equal(listing.status, 0, listing.stderr);
	assert.deepEqual(listing.stdout.trim().split('\n').filter((name) => !name.endsWith('/')).sort(),
		['research-inbox/main.js', 'research-inbox/manifest.json', 'research-inbox/styles.css']);
	for (const line of (await readFile(join(output, 'SHA256SUMS.txt'), 'utf8')).trim().split('\n')) {
		const [hash, name] = line.split('  ');
		assert.equal(createHash('sha256').update(await readFile(join(output, name))).digest('hex'), hash);
	}
});

test('community packaging rejects forbidden IDs and unknown options before creating artifacts', async (t) => {
	const f = await packageFixture(t);
	for (const id of ['obsidian-research-inbox', 'research-plugin', 'research1-inbox']) {
		await writeFile(join(f.root, 'manifest.json'), JSON.stringify({ ...f.manifest, id }));
		const result = f.run('--community'); assert.notEqual(result.status, 0); assert.match(result.stderr, /Community submission blocked/);
	}
	const result = f.run('--comunity'); assert.notEqual(result.status, 0); assert.match(result.stderr, /Unknown packaging option/);
	assert.equal((await readdir(f.root)).includes('dist'), false);
});

test('packaging rejects inconsistent supported versions before creating artifacts', async (t) => {
	const f = await packageFixture(t);
	await writeFile(join(f.root, 'versions.json'), JSON.stringify({ '0.1.0': '1.5.0' }));
	const result = f.run('--community'); assert.notEqual(result.status, 0); assert.match(result.stderr, /do not agree/);
	assert.equal((await readdir(f.root)).includes('dist'), false);
});
