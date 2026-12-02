// docs/assets/icon.svg -> icon-32/180/512.png  (사용: node tools/render_icon.js, playwright 필요)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const assets = path.join(__dirname, '..', 'docs', 'assets');
(async () => {
  const svg = fs.readFileSync(path.join(assets, 'icon.svg'), 'utf8');
  const b = await chromium.launch();
  for (const s of [512, 180, 32]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body>`);
    await p.screenshot({ path: path.join(assets, `icon-${s}.png`), omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
})();
