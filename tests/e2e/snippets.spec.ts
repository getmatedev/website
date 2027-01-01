import { expect, test } from '@playwright/test';
import { localSnippet, cardSnippet, parentSnippet } from '../../src/examples/snippets.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('snippet guide opens a reactive, editable example in the playground', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs/snippets');
  await expect(page.getByRole('heading', { name: 'Compose with snippets.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  await expect(page.locator('#local-example code')).toHaveText(localSnippet.source);
  await expect(page.locator('#card-example code')).toHaveText(cardSnippet.source);
  await expect(page.locator('#parent-example code')).toHaveText(parentSnippet.source);
  await page.getByRole('link', { name: 'Try the shared counter' }).click();
  expect(new URL(page.url()).searchParams.get('snippet')).toBe(localSnippet.source);
  const frame = page.frameLocator('#playground-root > iframe');
  const sandbox = frame.locator('#sandbox');
  await expect(sandbox.getByRole('button', { name: 'First: 0', exact: true })).toBeVisible({ timeout: 60000 });
  await sandbox.getByRole('button', { name: 'First: 0', exact: true }).click();
  await expect(sandbox.getByRole('button', { name: 'First: 1', exact: true })).toBeVisible();
  await expect(sandbox.getByRole('button', { name: 'Second: 1', exact: true })).toBeVisible();
  await sandbox.getByRole('button', { name: 'Second: 1', exact: true }).click();
  await expect(sandbox.getByRole('button', { name: 'First: 2', exact: true })).toBeVisible();
  const editor = frame.getByRole('textbox', { name: 'Editor content', exact: true });
  await editor.focus();
  const selectAll = await page.evaluate(() => /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'Meta+A' : 'Control+A');
  await editor.press(selectAll);
  await page.keyboard.insertText(localSnippet.source.replace('count = 0', 'count = 5'));
  await expect(sandbox.getByRole('button', { name: 'First: 5', exact: true })).toBeVisible({ timeout: 30000 });
  await expect(sandbox.getByRole('button', { name: 'Second: 5', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the snippet guide is reachable and readable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/get-started');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByRole('link', { name: 'Learn snippet composition' }).click();
  await expect(page).toHaveURL(/\/docs\/snippets\/?$/);
  await expect(page.getByRole('heading', { name: 'Compose with snippets.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pass snippets to a component' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
