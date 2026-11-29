const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const build = mkdtempSync(path.join(os.tmpdir(), 'b2b-guide-'));
try {
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'),
    '--target', 'ES2022', '--module', 'commonjs', '--moduleResolution', 'node', '--lib', 'ES2022,DOM',
    '--esModuleInterop', '--skipLibCheck', '--strict', '--types', 'node', '--outDir', build,
    ...['consent', 'model', 'store', 'projection', 'service', 'http'].map(name => path.join(root, `lib/guide/${name}.ts`)),
  ], { cwd: root, stdio: 'inherit' });
  const result = spawnSync(process.execPath, ['--test', path.join(root, 'tests/guide.test.cjs')], {
    cwd: root, stdio: 'inherit', env: { PATH: process.env.PATH, NODE_PATH: path.join(root, 'node_modules'), GUIDE_TEST_BUILD: build },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally { rmSync(build, { recursive: true, force: true }); }
