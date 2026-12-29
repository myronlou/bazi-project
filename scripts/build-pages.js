const { execFileSync } = require('node:child_process');
const { copyFileSync, mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
const frontend = join(root, 'frontend');
const output = join(frontend, 'build-pages');
const builder = require.resolve('react-scripts/scripts/build', { paths: [frontend] });
const siteUrl = 'https://myronlou.github.io/bazi-project/';

execFileSync(process.execPath, [builder], {
  cwd: frontend,
  stdio: 'inherit',
  env: {
    ...process.env,
    BUILD_PATH: output,
    PUBLIC_URL: '.',
    REACT_APP_SITE_URL: siteUrl,
    GENERATE_SOURCEMAP: 'false',
    REACT_APP_BROWSER_CALCULATION: 'true'
  }
});

writeFileSync(join(output, '.nojekyll'), '');
writeFileSync(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}</loc></url>
</urlset>
`);
// The README chart is a fictional example and contains no visitor data.
copyFileSync(join(root, 'docs', 'chart.png'), join(output, 'chart.png'));
mkdirSync(join(output, 'LICENSES'), { recursive: true });
for (const file of ['LICENSE', 'LICENSES/MIT.txt', 'LICENSES/CC-BY-4.0.txt']) {
  copyFileSync(join(root, file), join(output, file));
}
for (const pkg of ['lunar-javascript', 'moment', 'moment-timezone']) {
  copyFileSync(join(root, 'backend', 'node_modules', pkg, 'LICENSE'), join(output, 'LICENSES', pkg + '.txt'));
}
