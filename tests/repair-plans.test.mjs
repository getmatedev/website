import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Matec } from '@getmate/mate';
import { repairExamples, unsupportedRepairExample } from '../src/examples/repair-plans.mjs';

const require = createRequire(import.meta.url);
const mateRequire = createRequire(require.resolve('@getmate/mate'));
const nativeCli = path.resolve(path.dirname(mateRequire.resolve('@getmate/compiler')), '../../bin/matec.js');

test('repair examples preserve diagnostics and distinguish manual decisions from checked source', async () => {
  const compiler = await Matec();
  for (const example of repairExamples) {
    const report = compiler.repairPlan(example.source, example.filename);
    assert.equal(report.ok, false);
    assert.equal(report.status, 'requiresDecision');
    assert.deepEqual(report.diagnostics, compiler.check(example.source, example.filename).diagnostics);
    assert.equal(report.diagnostics[0].code, example.code);
    assert.equal(report.plans[0].id, example.planId);
    assert.equal(report.plans[0].requiresDecision, true);
    assert.ok(report.plans[0].alternatives.every(choice => choice.decisions.length > 0));
    assert.equal('edits' in report.plans[0], false);
    assert.equal(compiler.repairPlan(example.fixedSource, example.filename).status, 'notNeeded');
    assert.doesNotThrow(() => compiler.compile(example.fixedSource, `repair-${example.id}`));
  }
  const unsupported = compiler.repairPlan(unsupportedRepairExample.source, unsupportedRepairExample.filename);
  assert.equal(unsupported.status, 'unsupported');
  assert.equal(unsupported.ok, false);
  assert.deepEqual(unsupported.plans, []);
  assert.ok(compiler.skill('diagnostics').skill.sources.some(source => source.path.endsWith('/repair-plans.md')));
});

test('the displayed repair JSON equals the published native CLI and leaves source/output untouched', async () => {
  const compiler = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-docs-repair-'));
  try {
    for (const example of [...repairExamples, unsupportedRepairExample]) {
      const input = path.join(directory, example.filename);
      const output = input.replace(/\.mate$/, '.js');
      mkdirSync(path.dirname(input), { recursive: true });
      writeFileSync(input, example.source);
      writeFileSync(output, 'keep output');
      const result = spawnSync(process.execPath, [nativeCli, example.filename, '--repair-plan', '--json'],
        { cwd: directory, encoding: 'utf8', timeout: 30000 });
      assert.equal(result.status, 1, result.stderr);
      assert.equal(result.stderr, '');
      assert.deepEqual(JSON.parse(result.stdout), compiler.repairPlan(example.source, example.filename));
      assert.equal(readFileSync(input, 'utf8'), example.source);
      assert.equal(readFileSync(output, 'utf8'), 'keep output');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
