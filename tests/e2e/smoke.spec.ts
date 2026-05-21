import { expect, test } from '@playwright/test';

test('home renders primary CTA', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Mate Language/);
  await expect(page.getByRole('link', { name: 'Open Playground' })).toBeVisible();
});

test('playground page mounts base container', async ({ page }) => {
  await page.goto('/playground');
  await expect(page).toHaveTitle(/Mate Playground/);
  await expect(page.getByRole('heading', { name: 'Try Mate live in your browser.' })).toBeVisible();
  await expect(page.locator('#playground-root')).toBeVisible();
  await expect(page.getByText('Failed to load playground:')).toHaveCount(0);
});
