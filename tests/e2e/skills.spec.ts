import { expect, test } from '@playwright/test';
import { Matec } from '@getmate/mate';
import { skillIds, skillsExample } from '../../src/examples/skills.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('skills guide shows the real installed-version catalog and complete bundled Markdown', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const compiler = await Matec();
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Compiler-bundled skills', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Use the rules your compiler ships.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  const catalog = JSON.parse((await page.locator('#skills-catalog-json code').textContent())!);
  expect(catalog).toEqual(compiler.skills());
  expect(catalog.development).toBe(false);
  for (const id of skillIds) {
    const summary = page.getByText(`Read ${id} guide`, { exact: true });
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator(`#skills-${id}-content`)).toBeVisible();
    expect(await page.locator(`#skills-${id}-content code`).textContent()).toBe(compiler.skill(id).skill.content);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#skills-example code')).toHaveText(skillsExample.source);
  await expect(page.locator('#skills-version')).toContainText('development');
  await expect(page.locator('#skills-cli')).toContainText('RangeError');
  await page.screenshot({ path: testInfo.outputPath('skills-guide.png'), fullPage: true });
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  test(`offline guidance navigation and disclosure work at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/docs/skills');
    await page.getByRole('link', { name: 'Version identity', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Match guidance to the installed toolchain.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByText('Read diagnostics guide', { exact: true }).click();
    await expect(page.locator('#skills-diagnostics-content')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`skills-${width}.png`) });
  });
}
