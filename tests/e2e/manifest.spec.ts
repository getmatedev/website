import { expect, test } from '@playwright/test';
import { manifestExample, inferredExample } from '../../src/examples/manifest.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('manifest guide opens a current, recoverable inspector and exports exact JSON', async ({ page, context }, testInfo) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Component manifests', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Inspect component contracts.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  await expect(page.locator('#manifest-example code')).toHaveText(manifestExample.source);
  await expect(page.locator('#inferred-example code')).toHaveText(inferredExample.source);
  await page.getByText('View the compiler-generated excerpt', { exact: true }).click();
  const excerpt = JSON.parse((await page.locator('#manifest-excerpt code').textContent())!);
  expect(excerpt.publicApi.props.map((prop: { name: string }) => prop.name)).toEqual(['label', 'count', 'heading', 'children']);
  expect(excerpt.publicApi.emittedEvents).toBeNull();
  await page.screenshot({ path: testInfo.outputPath('manifest-guide.png'), fullPage: true });
  await page.getByRole('link', { name: 'Inspect this component', exact: true }).click();
  expect(new URL(page.url()).searchParams.get('view')).toBe('manifest');
  expect(new URL(page.url()).searchParams.get('snippet')).toBe(manifestExample.source);
  const frame = page.frameLocator('#playground-root > iframe');
  await expect(frame.getByRole('heading', { name: 'Component manifest', exact: true })).toBeVisible({ timeout: 60000 });
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  await expect(frame.getByRole('heading', { name: 'Public props (4)' })).toBeVisible();
  await expect(frame.locator('#sandbox')).toBeEmpty();
  const sourceEditor = frame.getByRole('textbox', { name: 'Editor content', exact: true });
  const selectAll = await page.evaluate(() => /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'Meta+A' : 'Control+A');
  const edit = async (source: string) => {
    await sourceEditor.focus();
    await sourceEditor.press(selectAll);
    await page.keyboard.insertText(source);
  };
  await edit('let { count } = props()\n<button onclick={count++}>Bad</button>');
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'invalid');
  await expect(frame.locator('#manifest-json')).toHaveValue('');
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeDisabled();
  await edit(manifestExample.source.replace('count = 2', 'count = 9'));
  await expect.poll(async () => JSON.parse(await frame.locator('#manifest-json').inputValue() || '{}').publicApi?.props[1].default.expression).toBe('9');
  await frame.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(frame.getByText('JSON copied.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await frame.locator('#manifest-json').inputValue());
  await page.screenshot({ path: testInfo.outputPath('manifest-inspector.png'), fullPage: true });
  await frame.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 0');
  await frame.locator('#sandbox button').click();
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 1');
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  test(`manifest guide and inspector are usable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/docs/manifest');
    await expect(page.getByRole('heading', { name: 'Inspect component contracts.' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByRole('link', { name: 'Inspect this component', exact: true }).click();
    const frame = page.frameLocator('#playground-root > iframe');
    await expect(frame.getByRole('heading', { name: 'Component manifest', exact: true })).toBeVisible({ timeout: 60000 });
    await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(await frame.locator('html').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    expect(JSON.parse(await frame.locator('#manifest-json').inputValue()).publicApi.props[1].default.expression).toBe('2');
    await page.screenshot({ path: testInfo.outputPath(`manifest-${width}.png`), fullPage: true });
  });
}
