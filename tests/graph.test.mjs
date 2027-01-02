import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Matec } from '@getmate/mate';
import { graphExample, invalidGraphExample } from '../src/examples/graph.mjs';

const require = createRequire(import.meta.url);
const mateRequire = createRequire(require.resolve('@getmate/mate'));
const nativeCli = path.resolve(path.dirname(mateRequire.resolve('@getmate/compiler')), '../../bin/matec.js');

test('the graph guide follows real bindings and source-scoped fingerprints', async () => {
  const compiler = await Matec();
  const report = compiler.graph(graphExample.source, graphExample.filename);
  assert.equal(report.ok, true);
  assert.equal(report.kind, 'graph');
  assert.equal(report.source.hash, `sha256:${createHash('sha256').update(graphExample.source).digest('hex')}`);
  const nodes = new Map(report.graph.nodes.map(node => [node.id, node]));
  assert.equal(nodes.size, report.graph.nodes.length);
  const links = report.graph.edges.map(edge => {
    assert.ok(nodes.has(edge.from));
    assert.equal(nodes.get(edge.to).kind, 'declaration');
    return [edge.kind, nodes.get(edge.from).name, nodes.get(edge.to).declarationKind];
  });
  assert.ok(links.some(link => JSON.stringify(link) === JSON.stringify(['componentImport', 'Card', 'component'])));
  assert.ok(links.some(link => JSON.stringify(link) === JSON.stringify(['renderTarget', 'row', 'snippet'])));
  assert.ok(links.some(link => JSON.stringify(link) === JSON.stringify(['renderTarget', 'children', 'prop'])));
  assert.ok(links.some(link => JSON.stringify(link) === JSON.stringify(['references', 'value', 'parameter'])));
  assert.equal(report.graph.nodes.find(node => node.name === 'Card' && node.kind === 'declaration').importSource, './card.mate');
  assert.equal(report.graph.nodes.find(node => node.name === 'children' && node.kind === 'renderCall').optional, true);
  assert.deepEqual(compiler.graph(graphExample.source, 'another.mate').graph, report.graph);
  assert.notEqual(compiler.graph(`${graphExample.source}\n`).graph.hash, report.graph.hash);
  const failed = compiler.graph(invalidGraphExample.source, invalidGraphExample.filename);
  assert.equal(failed.graph, null);
  assert.deepEqual(failed.diagnostics, compiler.check(invalidGraphExample.source, invalidGraphExample.filename).diagnostics);
  assert.equal(failed.diagnostics[0].code, 'MATE_PROP_READONLY');
});

test('the documented graph reports equal native CLI output without generating files', async () => {
  const compiler = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-docs-graph-'));
  try {
    for (const example of [graphExample, invalidGraphExample]) {
      const input = path.join(directory, example.filename);
      mkdirSync(path.dirname(input), { recursive: true });
      writeFileSync(input, example.source);
      const expected = compiler.graph(example.source, example.filename);
      const result = spawnSync(process.execPath, [nativeCli, example.filename, '--graph', '--json'],
        { cwd: directory, encoding: 'utf8', timeout: 30000 });
      assert.equal(result.status, expected.ok ? 0 : 1, result.stderr);
      assert.equal(result.stderr, '');
      assert.deepEqual(JSON.parse(result.stdout), expected);
      assert.equal(readFileSync(input, 'utf8'), example.source);
      assert.equal(existsSync(input.replace(/\.mate$/, '.js')), false);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
