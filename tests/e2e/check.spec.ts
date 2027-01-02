import { expect, test } from '@playwright/test';
import { checkExample, fixedCheckExample, projectCheckExample } from '../../src/examples/check.mjs';
import packageJson from '../../package.json' with { type: 'json' };

test('check guide shows the real JSON report and opens navigable diagnostics with recovery', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Static checks and diagnostics', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Find errors before running code.' })).toBeVisible();
  await expect(page.getByText(`Available in Mate ${packageJson.dependencies['@getmate/mate']}`, { exact: true })).toBeVisible();
  await expect(page.locator('#check-example code')).toHaveText(checkExample.source);
  await expect(page.locator('#check-fix code')).toHaveText(fixedCheckExample.source);
  const report = JSON.parse((await page.locator('#check-report code').textContent())!);
  expect(report.source.file).toBe(checkExample.filename);
  expect(report.diagnostics[0]).toMatchObject({ code: 'MATE_PROP_READONLY', severity: 'error',
    range: { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } } });
  await page.getByText('View the project JSON report', { exact: true }).click();
  const project = JSON.parse((await page.locator('#project-check-report code').textContent())!);
  expect(project.kind).toBe('project');
  expect(project.ok).toBe(false);
  expect(project.source.directory).toBe('.');
  expect(project.files.map((file: any) => file.source.file)).toEqual(projectCheckExample.files.map(file => file.filename));
  expect(project.files[0].ok).toBe(true);
  expect(project.files[1]).toEqual(report);
  await expect(page.locator('#project-check')).toContainText('MATE_PROJECT_EMPTY');
  await expect(page.locator('#project-check')).toContainText('--exclude fixtures');
  await page.screenshot({ path: testInfo.outputPath('check-guide.png'), fullPage: true });
  await page.getByRole('link', { name: 'Try this diagnostic', exact: true }).click();
  expect(new URL(page.url()).searchParams.get('snippet')).toBe(checkExample.source);
  expect(new URL(page.url()).searchParams.get('view')).toBe('manifest');
  const frame = page.frameLocator('#playground-root > iframe');
  const diagnostic = frame.getByRole('button', { name: /MATE_PROP_READONLY/ });
  await expect(diagnostic).toBeVisible({ timeout: 60000 });
  await expect(diagnostic).toContainText('Line 2, column 34');
  await diagnostic.focus();
  await page.keyboard.press('Enter');
  const editor = frame.getByRole('textbox', { name: 'Editor content', exact: true });
  await expect(editor).toBeFocused();
  expect(await frame.locator('#mate-editor').evaluate(node => {
    const monaco = (node.ownerDocument.defaultView as any).monaco;
    const editor = monaco.editor.getEditors().find((editor: any) => editor.getModel()?.getLanguageId() === 'mate');
    return editor.getModel().getValueInRange(editor.getSelection());
  })).toBe('value');
  const selectAll = await page.evaluate(() => /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'Meta+A' : 'Control+A');
  await editor.press(selectAll);
  await page.keyboard.insertText(fixedCheckExample.source);
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  await expect(frame.getByRole('region', { name: 'Source diagnostics' })).toBeHidden();
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeEnabled();
  await frame.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(frame.locator('#sandbox button')).toHaveText('0');
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768]) {
  test(`check guide and diagnostic navigation are usable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/docs/check');
    await expect(page.getByRole('heading', { name: 'Find errors before running code.' })).toBeVisible();
    await page.getByRole('link', { name: 'Check a directory', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Check a directory for CI', exact: true })).toBeVisible();
    await expect(page.locator('#project-check')).toContainText('MATE_PROJECT_EMPTY');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.getByRole('link', { name: 'Try this diagnostic', exact: true }).click();
    const frame = page.frameLocator('#playground-root > iframe');
    const diagnostic = frame.getByRole('button', { name: /MATE_PROP_READONLY/ });
    await expect(diagnostic).toBeVisible({ timeout: 60000 });
    await diagnostic.click();
    await expect(frame.getByRole('textbox', { name: 'Editor content', exact: true })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(await frame.locator('html').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`check-${width}.png`), fullPage: true });
  });
}
