import { expect, test } from '@playwright/test';

for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['tablet', { width: 768, height: 1024 }],
  ['mobile', { width: 390, height: 844 }],
  ['compact mobile', { width: 320, height: 740 }],
] as const) {
  test(`docs navigation is accessible on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const docs = page.getByRole('banner').getByRole('link', { name: 'Docs', exact: true });
    await expect(docs).toBeVisible();
    await expect(docs).toHaveAttribute('href', '/docs');
    const bounds = await docs.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
    await docs.click();

    await expect(page).toHaveURL(/\/docs\/?$/);
    await expect(page.getByRole('heading', { name: 'Mate documentation.', exact: true })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

    await page.getByRole('main').getByRole('link', { name: 'Get Started', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/get-started\/?$/);
    await expect(page.getByRole('heading', { name: 'Create your first Mate application.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');
    await docs.click();
    await page.getByRole('main').getByRole('link', { name: 'Snippet composition', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/snippets\/?$/);
    await expect(page.getByRole('heading', { name: 'Compose with snippets.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');

    await docs.click();
    await page.getByRole('main').getByRole('link', { name: 'Static checks and diagnostics', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/check\/?$/);
    await expect(page.getByRole('heading', { name: 'Find errors before running code.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');

    await docs.click();
    await page.getByRole('main').getByRole('link', { name: 'Component graphs', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/graph\/?$/);
    await expect(page.getByRole('heading', { name: 'Follow bindings through your component.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');

    await docs.click();
    await page.getByRole('main').getByRole('link', { name: 'Compiler-bundled skills', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/skills\/?$/);
    await expect(page.getByRole('heading', { name: 'Use the rules your compiler ships.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');

    await docs.click();
    await page.getByRole('main').getByRole('link', { name: 'Repair plans', exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/repair-plans\/?$/);
    await expect(page.getByRole('heading', { name: 'Review a repair before changing source.' })).toBeVisible();
    await expect(docs).toHaveAttribute('aria-current', 'page');

    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: 'Read the Docs', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Mate documentation.', exact: true })).toBeVisible();
  });
}
