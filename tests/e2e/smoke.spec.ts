import { expect, test } from '@playwright/test';
import packageJson from '../../package.json' with { type: 'json' };

const mateVersion = packageJson.dependencies['@getmate/mate'];

test('home renders primary CTA', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Mate Language/);
  await expect(page.getByRole('link', { name: 'Open Playground' })).toBeVisible();
  await expect(page.getByText(`Mate v${mateVersion}`, { exact: true })).toBeVisible();
});

test('home compiles the counter and updates state on click', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('#hero-live-demo');
  await expect(demo.getByText('Clicks: 0')).toBeVisible({ timeout: 30000 });
  await demo.getByRole('button', { name: 'Click', exact: true }).click();
  await expect(demo.getByText('Clicks: 1')).toBeVisible();
});

test('playground page mounts base container', async ({ page }) => {
  await page.goto('/playground');
  await expect(page).toHaveTitle(/Mate Playground/);
  await expect(page.getByRole('heading', { name: 'Try Mate live in your browser.' })).toBeVisible();
  await expect(page.locator('#playground-root')).toBeVisible();
  await expect(page.getByText('Failed to load playground:')).toHaveCount(0);
});

test('playground compiles a supplied counter and renders an interactive preview', async ({ page }) => {
  const runtimeErrors: string[] = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  const snippet = 'let count = 0\n\n<div><p>Clicks: {count}</p><button onclick={count++}>Increment</button></div>';
  await page.goto(`/playground?snippet=${encodeURIComponent(snippet)}`);
  const frame = page.frameLocator('#playground-root > iframe');
  await expect(frame.locator('#sandbox').getByText('Clicks: 0')).toBeVisible({ timeout: 60000 });
  await frame.locator('#sandbox').getByRole('button', { name: 'Increment' }).click();
  await expect(frame.locator('#sandbox').getByText('Clicks: 1')).toBeVisible();

  const editor = frame.getByRole('textbox', { name: 'Editor content', exact: true });
  await editor.focus();
  const selectAll = await page.evaluate(() => /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'Meta+A' : 'Control+A');
  await editor.press(selectAll);
  await page.keyboard.insertText(snippet.replace('count = 0', 'count = 5').replace('Clicks:', 'Edited:'));
  await expect(frame.locator('#sandbox').getByText('Edited: 5')).toBeVisible({ timeout: 30000 });
  expect(runtimeErrors).toEqual([]);
});

test('nested counter interpolation stays reactive inside strong markup', async ({ page, baseURL }) => {
  const snippet = `let count = 0

<section class="counter">
  <p class="counter-value">Clicks: <strong>{count}</strong></p>
  <button onclick={count++}>Increment</button>
</section>`;
  await page.goto(`/playground?snippet=${encodeURIComponent(snippet)}`);
  const destination = new URL(page.url());
  expect(destination.origin).toBe(new URL(baseURL!).origin);
  expect(destination.searchParams.get('snippet')).toBe(snippet);
  const sandbox = page.frameLocator('#playground-root > iframe').locator('#sandbox');
  await expect(sandbox.locator('strong')).toHaveText('0', { timeout: 60000 });
  await sandbox.getByRole('button', { name: 'Increment' }).click();
  await expect(sandbox.locator('strong')).toHaveText('1');
});

test('getting started documents the selected CLI release and reporting paths', async ({ page }) => {
  await page.goto('/docs/get-started');
  await expect(page.getByRole('heading', { name: 'Create your first Mate application.' })).toBeVisible();
  await expect(page.locator('pre').filter({ hasText: `@getmate/mate@${mateVersion}` })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Report a compiler or CLI issue' })).toHaveAttribute('href', 'https://github.com/getmatedev/mate/issues/new/choose');
});
