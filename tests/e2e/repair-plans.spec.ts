import { expect, test } from '@playwright/test';
import { Matec } from '@getmate/mate';
import { repairExamples, unsupportedRepairExample } from '../../src/examples/repair-plans.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('repair guide presents real decision plans and explicitly chosen examples', async ({ page }, testInfo) => {
  const compiler = await Matec();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Repair plans', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Review a repair before changing source.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  for (const example of repairExamples) {
    await expect(page.locator(`#repair-source-${example.id} code`)).toHaveText(example.source);
    await expect(page.locator(`#repair-choice-${example.id} code`)).toHaveText(example.fixedSource);
    const summary = page.getByText(`View ${example.id} JSON report`, { exact: true });
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`#repair-report-${example.id}`)).toBeVisible();
    const report = JSON.parse((await page.locator(`#repair-report-${example.id} code`).textContent())!);
    expect(report).toEqual(compiler.repairPlan(example.source, example.filename));
    expect(report.ok).toBe(false);
    expect(report.status).toBe('requiresDecision');
    await expect(page.locator(`#repair-alternatives-${example.id} [data-alternative-id]`)).toHaveCount(report.plans[0].alternatives.length);
    await page.keyboard.press('Enter');
  }
  const unsupported = JSON.parse((await page.locator('#repair-unsupported-report code').textContent())!);
  expect(unsupported).toEqual(compiler.repairPlan(unsupportedRepairExample.source, unsupportedRepairExample.filename));
  expect(unsupported.status).toBe('unsupported');
  await expect(page.locator('#repair-statuses')).toContainText('unavailable');
  await expect(page.locator('#repair-identity')).toContainText('source.hash');
  await page.screenshot({ path: testInfo.outputPath('repair-guide.png'), fullPage: true });
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  test(`repair alternatives and JSON are readable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/docs/repair-plans');
    await page.getByRole('link', { name: 'Read the decisions', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Choose who owns the state', exact: true })).toBeVisible();
    await expect(page.locator('#repair-alternatives-readonly')).toContainText('Request an update from the owner');
    await page.getByText('View readonly JSON report', { exact: true }).click();
    await expect(page.locator('#repair-report-readonly')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`repair-${width}.png`) });
  });
}
