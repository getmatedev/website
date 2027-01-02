import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Matec } from '@getmate/mate';
import { projectCheckExample, projectCheckReport } from '../src/examples/check.mjs';

const require = createRequire(import.meta.url);
const mateRequire = createRequire(require.resolve('@getmate/mate'));
// The published compiler ships this CLI launcher and all supported native targets.
const nativeCli = path.resolve(path.dirname(mateRequire.resolve('@getmate/compiler')), '../../bin/matec.js');

test('the displayed project report equals the published native CLI for the shared file tree', async () => {
  const compiler = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-docs-project-'));
  const check = (...exclusions) => spawnSync(process.execPath,
    [nativeCli, '.', '--check', '--json', ...exclusions.flatMap(path => ['--exclude', path])],
    { cwd: directory, encoding: 'utf8', timeout: 30000 });
  try {
    for (const file of [...projectCheckExample.files, ...projectCheckExample.ignoredFiles]) {
      mkdirSync(path.dirname(path.join(directory, file.filename)), { recursive: true });
      writeFileSync(path.join(directory, file.filename), file.source);
    }
    const result = check(...projectCheckExample.exclusions);
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stderr, '');
    assert.deepEqual(JSON.parse(result.stdout), projectCheckReport(compiler));
    const valid = check('fixtures', 'src/check-counter.mate');
    assert.equal(valid.status, 0, valid.stderr);
    assert.equal(JSON.parse(valid.stdout).ok, true);
    assert.deepEqual(JSON.parse(valid.stdout).files.map(file => file.source.file), ['src/app.mate']);
    const empty = check('fixtures', 'src');
    assert.equal(empty.status, 2);
    assert.equal(JSON.parse(empty.stdout).diagnostics[0].code, 'MATE_PROJECT_EMPTY');
    for (const file of projectCheckExample.files) {
      assert.equal(readFileSync(path.join(directory, file.filename), 'utf8'), file.source);
      assert.equal(existsSync(path.join(directory, file.filename.replace(/\.mate$/, '.js'))), false);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
