const { execFileSync, spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync, mkdirSync, symlinkSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const build = mkdtempSync(path.join(os.tmpdir(), 'b2b-nutri-library-'));
try {
  const config = path.join(build, 'tsconfig.json');
  writeFileSync(config, JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'commonjs', moduleResolution: 'node',
      lib: ['ES2022', 'DOM'], esModuleInterop: true, skipLibCheck: true, strict: true,
      types: ['node'], typeRoots: [path.join(root, 'node_modules/@types')],
      baseUrl: root, paths: { '@/*': ['./*'] },
      rootDir: path.dirname(root), outDir: build,
    },
    files: ['data/content-taxonomy.ts', 'lib/content-classification.ts', 'lib/library-browser.ts', 'data/home-books.ts',
      'data/library/categories.ts', 'data/library/articles.ts', 'app/sitemap.ts',
      'types/mdx.d.ts', 'next-env.d.ts'].map((file) => path.join(root, file)),
  }));
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '-p', config], {
    cwd: root, stdio: 'inherit',
  });
  mkdirSync(path.join(build, 'web'), { recursive: true });
  symlinkSync(path.join(root, 'public'), path.join(build, 'web/public'), 'dir');
  symlinkSync(path.resolve(root, '../editorial'), path.join(build, 'editorial'), 'dir');
  const result = spawnSync(process.execPath, ['--test', path.join(__dirname, 'library.test.cjs')], {
    cwd: root, stdio: 'inherit',
    env: { PATH: process.env.PATH, NODE_PATH: path.join(root, 'node_modules'), LIBRARY_TEST_BUILD: path.join(build, 'web') },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(build, { recursive: true, force: true });
}
