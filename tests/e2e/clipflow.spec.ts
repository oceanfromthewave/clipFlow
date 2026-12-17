import { expect, openTestPage, selectAndCopy, test } from './fixtures';

const HTML = `<!doctype html><title>테스트 페이지</title>
<p id="url">https://example.com/docs</p>
<p id="secret">DB_PASSWORD=hunter22</p>
<button id="copy-button" onclick="navigator.clipboard.writeText('button copied text')">복사</button>`;

test('복사한 텍스트가 사이드 패널에 실시간으로 쌓이고 관리된다', async ({
  context,
  extensionId,
}) => {
  const panel = await context.newPage();
  await panel.goto(`chrome-extension://${extensionId}/sidepanel.html`);
  await expect(panel.getByText('Text you copy on a web page will appear here.')).toBeVisible();

  const page = await openTestPage(context, HTML);

  // 1) 드래그 복사: 분류되어 저장, 같은 텍스트를 다시 복사하면 횟수만 증가
  await selectAndCopy(page, '#url');
  const urlCard = panel.getByRole('listitem').filter({ hasText: 'https://example.com/docs' });
  await expect(urlCard).toBeVisible();
  await expect(urlCard.getByLabel('Link')).toBeVisible();
  await expect(urlCard).toContainText('테스트 페이지');
  await selectAndCopy(page, '#url');
  await expect(urlCard).toContainText('Copied 2 times');

  // 2) 페이지의 복사 버튼(navigator.clipboard.writeText)
  await page.click('#copy-button');
  await expect(panel.getByRole('listitem').filter({ hasText: 'button copied text' })).toBeVisible();

  // 3) 민감정보는 저장하지 않는다
  await selectAndCopy(page, '#secret');
  await page.waitForTimeout(500);
  await expect(panel.getByText('DB_PASSWORD')).toHaveCount(0);
  await expect(panel.getByRole('listitem')).toHaveCount(2);

  // 4) 검색과 카테고리 필터
  await panel.getByLabel('Search history').fill('button');
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  await panel.getByLabel('Search history').fill('');
  await panel.getByLabel('Category').selectOption('url');
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  await panel.getByLabel('Category').selectOption('all');

  // 5) 즐겨찾기 필터, 고정하면 맨 위로
  const buttonCard = panel.getByRole('listitem').filter({ hasText: 'button copied text' });
  await urlCard.getByRole('button', { name: 'Favorite', exact: true }).click();
  await panel.getByRole('button', { name: 'Show favorites only' }).click();
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  await panel.getByRole('button', { name: 'Show favorites only' }).click();
  await urlCard.getByRole('button', { name: 'Pin' }).click();
  await expect(panel.getByRole('listitem').first()).toContainText('https://example.com/docs');

  // 6) 다시 복사: 클립보드는 시스템 공용이라, 읽기 권한이 있는 테스트 페이지에서 확인한다.
  await buttonCard.getByRole('button', { name: 'Copy again' }).click();
  await expect(buttonCard.getByRole('button', { name: 'Copied' })).toBeVisible();
  await page.bringToFront();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('button copied text');
  await panel.bringToFront();

  // 7) 수정: 카테고리도 다시 분류된다
  await buttonCard.getByRole('button', { name: 'Edit' }).click();
  await panel.getByLabel('Edit clip').fill('someone@example.com');
  await panel.getByRole('button', { name: 'Save' }).click();
  const emailCard = panel.getByRole('listitem').filter({ hasText: 'someone@example.com' });
  await expect(emailCard.getByLabel('Email')).toBeVisible();

  // 8) 삭제와 전체 삭제
  await emailCard.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(panel.getByRole('listitem')).toHaveCount(1);
  panel.once('dialog', (dialog) => void dialog.accept());
  await panel.getByRole('button', { name: 'Delete all' }).click();
  await expect(panel.getByText('Text you copy on a web page will appear here.')).toBeVisible();
});
