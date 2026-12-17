import path from 'node:path';
import { test as base, chromium, type BrowserContext, type Page } from '@playwright/test';

const EXTENSION_PATH = path.resolve('.output/chrome-mv3');
/** 테스트용 웹페이지 주소. 실제 네트워크 대신 page.route로 응답한다. https라서 clipboard API가 있다. */
export const TEST_PAGE_URL = 'https://clipflow.test/';

export const test = base.extend<{ context: BrowserContext; extensionId: string }>({
  // eslint-disable-next-line no-empty-pattern -- Playwright fixture는 첫 인자를 구조 분해해야 한다.
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium', // 확장 프로그램은 headless shell이 아닌 Chromium에서만 로드된다.
      args: [
        '--lang=en-US', // UI 언어 고정: 시스템 언어와 무관하게 영어 문구로 검증한다.
        `--disable-extensions-except=${EXTENSION_PATH}`,
        `--load-extension=${EXTENSION_PATH}`,
      ],
    });
    await use(context);
    await context.close();
  },
  extensionId: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    await use(new URL(worker.url()).host);
  },
});

export const expect = test.expect;

/** 주어진 HTML을 TEST_PAGE_URL에 띄운다. content script가 주입될 때까지 기다린다. */
export async function openTestPage(context: BrowserContext, html: string): Promise<Page> {
  const page = await context.newPage();
  await page.route(TEST_PAGE_URL, (route) =>
    route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }),
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: new URL(TEST_PAGE_URL).origin,
  });
  await page.goto(TEST_PAGE_URL);
  return page;
}

/** 요소의 텍스트를 선택하고 Ctrl+C로 복사한다. */
export async function selectAndCopy(page: Page, selector: string): Promise<void> {
  await page.locator(selector).selectText();
  await page.keyboard.press('Control+C');
}
