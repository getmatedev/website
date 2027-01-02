import { expect, test } from '@playwright/test';
import { Matec } from '@getmate/mate';
import { graphExample, invalidGraphExample } from '../../src/examples/graph.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('graph guide displays the exact compiler snapshot, links and invalid-source report', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const compiler = await Matec();
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Component graphs', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Follow bindings through your component.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  await expect(page.locator('#graph-source code')).toHaveText(graphExample.source);
  const details = page.getByText('View the complete graph JSON', { exact: true });
  await details.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#graph-report')).toBeVisible();
  const report = JSON.parse((await page.locator('#graph-report code').textContent())!);
  expect(report).toEqual(compiler.graph(graphExample.source, graphExample.filename));
  await expect(page.locator('#graph-links')).toContainText('renderTarget');
  await expect(page.locator('#graph-links')).toContainText('children');
  await expect(page.locator('#graph-identity')).toContainText(report.source.hash);
  await expect(page.locator('#graph-identity')).toContainText(report.graph.hash);
  const failed = JSON.parse((await page.locator('#graph-invalid-report code').textContent())!);
  expect(failed).toEqual(compiler.graph(invalidGraphExample.source, invalidGraphExample.filename));
  expect(failed.graph).toBeNull();
  await expect(page.locator('#graph-errors')).toContainText('MATE_IO_READ');
  await page.screenshot({ path: testInfo.outputPath('graph-guide.png'), fullPage: true });
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  test(`graph JSON and identity navigation work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/docs/graph');
    await page.getByRole('link', { name: 'Snapshot identity', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Keep node IDs with their snapshot.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByText('View the complete graph JSON', { exact: true }).click();
    await expect(page.locator('#graph-report')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`graph-${width}.png`), fullPage: true });
  });
}
