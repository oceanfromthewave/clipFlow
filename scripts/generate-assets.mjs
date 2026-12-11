// 확장 프로그램 아이콘과 Chrome 웹 스토어 이미지를 만든다.
// 실행: pnpm assets (먼저 pnpm build로 .output/chrome-mv3를 만든다)
// 결과: public/icon/*.png (WXT가 manifest icons에 자동 등록), store/*.png (스토어 등록용)
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const EXTENSION_PATH = path.resolve('.output/chrome-mv3');

/** padding: 투명 여백(128px 기준). 스토어용 128 아이콘은 96px 그림 + 사방 16px 여백이 권장 크기다. */
function iconSvg(size, padding) {
  const inner = 128 - padding * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#4f46e5"/>
  </linearGradient></defs>
  <g transform="translate(${padding} ${padding}) scale(${inner / 128})">
    <rect width="128" height="128" rx="30" fill="url(#g)"/>
    <rect x="30" y="24" width="68" height="84" rx="12" fill="#fff"/>
    <rect x="46" y="14" width="36" height="20" rx="8" fill="#fff" stroke="#4f46e5" stroke-width="6"/>
    <rect x="44" y="50" width="40" height="9" rx="4.5" fill="#60a5fa"/>
    <rect x="44" y="66" width="30" height="9" rx="4.5" fill="#93c5fd"/>
    <rect x="44" y="82" width="36" height="9" rx="4.5" fill="#bfdbfe"/>
  </g>
</svg>`;
}

// 스크린샷용 예시 데이터. 실제 개인 정보가 아니다.
const SAMPLE_CLIPS = [
  ['https://developer.chrome.com/docs/extensions/reference/api/sidePanel', 'sidePanel API 문서'],
  ['const total = items.reduce((sum, item) => sum + item.price, 0);', 'Array.reduce 사용법'],
  ['hello@example.com', '문의하기'],
  ['02-123-4567', '고객센터 안내'],
  ['다음 회의는 목요일 오후 3시, 3층 회의실에서 진행합니다.', '팀 공지'],
  ['1,250,000', '견적서'],
];

async function renderPng(browser, html, file, width, height, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style>${html}`);
  await page.screenshot({ path: file, omitBackground: transparent });
  await page.close();
}

async function makeIcons(browser) {
  await mkdir('public/icon', { recursive: true });
  for (const size of [16, 32, 48]) {
    await renderPng(browser, iconSvg(size, 4), `public/icon/${size}.png`, size, size, true);
  }
  await renderPng(browser, iconSvg(128, 16), 'public/icon/128.png', 128, 128, true);
}

/** 확장 프로그램을 띄워 예시 데이터를 넣고, 사이드 패널 화면을 PNG(base64)로 찍는다. */
async function capturePanel() {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${EXTENSION_PATH}`, `--load-extension=${EXTENSION_PATH}`],
  });
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
  const panel = await context.newPage();
  await panel.setViewportSize({ width: 400, height: 720 });
  await panel.goto(`chrome-extension://${new URL(worker.url()).host}/sidepanel.html`);

  for (const [text, sourceTitle] of [...SAMPLE_CLIPS].reverse()) {
    await panel.evaluate((message) => chrome.runtime.sendMessage(message), {
      type: 'clip:captured',
      text,
      sourceUrl: 'https://example.com',
      sourceTitle,
    });
  }
  const first = panel.getByRole('listitem').first();
  await first.getByRole('button', { name: '고정' }).click();
  await first.getByRole('button', { name: '즐겨찾기' }).click();
  await panel.getByRole('listitem').nth(2).getByRole('button', { name: '즐겨찾기' }).click();
  await panel.mouse.move(0, 0);

  const png = await panel.screenshot();
  await context.close();
  return png.toString('base64');
}

async function makeStoreImages(browser, panelBase64) {
  await mkdir('store', { recursive: true });
  const icon = iconSvg(72, 0);
  const font = `font-family:'Segoe UI','Malgun Gothic',system-ui,sans-serif`;

  // 스크린샷 1280x800
  await renderPng(
    browser,
    `<div style="${font};width:1280px;height:800px;display:flex;align-items:center;gap:72px;padding:0 96px;box-sizing:border-box;background:linear-gradient(135deg,#eff6ff,#eef2ff)">
      <div style="flex:1">
        ${icon}
        <h1 style="font-size:56px;margin:24px 0 16px;color:#111827">ClipFlow</h1>
        <p style="font-size:28px;line-height:1.5;color:#374151;margin:0">복사한 텍스트를 자동으로 기록하고<br>분류해서, 필요할 때 바로 다시 씁니다.</p>
        <ul style="font-size:22px;line-height:2;color:#4b5563;margin:32px 0 0;padding-left:24px">
          <li>링크·이메일·전화번호·코드 자동 분류</li>
          <li>검색, 즐겨찾기, 고정, 한 번에 다시 복사</li>
          <li>모든 기록은 내 컴퓨터에만 저장</li>
        </ul>
      </div>
      <img src="data:image/png;base64,${panelBase64}" style="width:400px;border-radius:16px;box-shadow:0 20px 50px rgba(30,41,59,.25)">
    </div>`,
    'store/screenshot-1.png',
    1280,
    800,
  );

  // 작은 프로모션 타일 440x280
  await renderPng(
    browser,
    `<div style="${font};width:440px;height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#3b82f6,#4f46e5);color:#fff">
      ${iconSvg(96, 0).replace('fill="url(#g)"', 'fill="rgba(255,255,255,.15)"')}
      <div style="font-size:40px;font-weight:700;margin-top:12px">ClipFlow</div>
      <div style="font-size:18px;opacity:.9;margin-top:4px">스마트 클립보드 기록</div>
    </div>`,
    'store/promo-small-440x280.png',
    440,
    280,
  );
}

const browser = await chromium.launch();
try {
  await makeIcons(browser);
  await makeStoreImages(browser, await capturePanel());
  console.log('아이콘: public/icon/*.png, 스토어 이미지: store/*.png');
} finally {
  await browser.close();
}
