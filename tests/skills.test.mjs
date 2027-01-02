import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Matec } from '@getmate/mate';
import { skillIds, skillsExample } from '../src/examples/skills.mjs';
import packageJson from '../package.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const mateRequire = createRequire(require.resolve('@getmate/mate'));
const nativeCli = path.resolve(path.dirname(mateRequire.resolve('@getmate/compiler')), '../../bin/matec.js');

test('the skills guide uses the exact published catalog and compilable bundled examples', async () => {
  const compiler = await Matec();
  const catalog = compiler.skills();
  assert.equal(catalog.version, packageJson.dependencies['@getmate/mate']);
  assert.equal(catalog.development, false);
  assert.equal(catalog.schemaVersion, 1);
  assert.deepEqual(catalog.skills.map(skill => skill.id), skillIds);
  for (const id of skillIds) {
    const guide = compiler.skill(id);
    assert.equal(guide.version, catalog.version);
    assert.equal(guide.development, false);
    assert.equal(guide.skill.id, id);
    assert.ok(guide.skill.sources.length > 0);
  }
  let count = 0;
  for (const match of compiler.skill('language').skill.content.matchAll(/```mate\n([\s\S]*?)\n```/g)) {
    assert.equal(compiler.check(match[1]).ok, true);
    assert.doesNotThrow(() => compiler.compile(match[1], `skill-example-${count++}`));
  }
  assert.ok(count >= 5);
  assert.equal(compiler.check(skillsExample.source, skillsExample.filename).ok, true);
  assert.equal(compiler.graph(skillsExample.source, skillsExample.filename).ok, true);
  assert.throws(() => compiler.skill('Language'), RangeError);
  assert.deepEqual(compiler.skills(), catalog);
});

test('the displayed complete guides match standalone native output from an empty directory', async () => {
  const compiler = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-docs-skills-'));
  try {
    for (const [args, expected] of [[['--skills', '--json'], compiler.skills()],
      ...skillIds.map(id => [['--skill', id, '--json'], compiler.skill(id)])]) {
      const result = spawnSync(process.execPath, [nativeCli, ...args], { cwd: directory, encoding: 'utf8', timeout: 30000 });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stderr, '');
      assert.deepEqual(JSON.parse(result.stdout), expected);
    }
    assert.deepEqual(readdirSync(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
