const { execFileSync } = require('node:child_process');
const { copyFileSync, mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const frontend = join(root, 'frontend');
const output = join(frontend, 'build-pages');
const builder = require.resolve('react-scripts/scripts/build', { paths: [frontend] });

execFileSync(process.execPath, [builder], {
  cwd: frontend,
  stdio: 'inherit',
  env: {
    ...process.env,
    BUILD_PATH: output,
    PUBLIC_URL: '.',
    GENERATE_SOURCEMAP: 'false',
    REACT_APP_BROWSER_CALCULATION: 'true'
  }
});

writeFileSync(join(output, '.nojekyll'), '');
mkdirSync(join(output, 'LICENSES'), { recursive: true });
for (const file of ['LICENSE', 'LICENSES/MIT.txt', 'LICENSES/CC-BY-4.0.txt']) {
  copyFileSync(join(root, file), join(output, file));
}
for (const pkg of ['lunar-javascript', 'moment', 'moment-timezone']) {
  copyFileSync(join(root, 'backend', 'node_modules', pkg, 'LICENSE'), join(output, 'LICENSES', pkg + '.txt'));
}
