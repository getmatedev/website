import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { Matec } from '@getmate/mate';
import { localSnippet, cardSnippet, parentSnippet } from '../src/examples/snippets.mjs';
import { manifestExample, inferredExample, manifestExcerpt } from '../src/examples/manifest.mjs';
import { checkExample, fixedCheckExample } from '../src/examples/check.mjs';

let compiler;
before(async () => { compiler = await Matec(); });

for (const [name, example] of Object.entries({ localSnippet, cardSnippet, parentSnippet })) {
  test(`the displayed ${name} example compiles with the installed public runtime`, () => {
    assert.doesNotThrow(() => compiler.compile(example.source, `docs-${name.toLowerCase()}`));
  });
}

test('the documented parent and child agree on their renderable inputs', () => {
  const child = compiler.analyze(cardSnippet.source);
  const parent = compiler.analyze(parentSnippet.source);
  assert.deepEqual(child.diagnostics, []);
  assert.deepEqual(parent.diagnostics, []);
  const props = new Set(child.symbols.filter(symbol => symbol.kind === 'prop').map(symbol => symbol.name));
  const call = parent.components.find(component => component.name === 'Card');
  assert.ok(call, 'the parent must use the imported Card');
  for (const input of call.attributes) assert.ok(props.has(input.name), `Card must declare ${input.name}`);
  assert.equal(call.implicitChildren, true);
  assert.ok(props.has('children'));
});

test('the displayed manifest example keeps public, private and local facts separate', () => {
  const manifest = compiler.manifest(manifestExample.source, 'manifest-card', manifestExample.filename);
  assert.doesNotThrow(() => compiler.compile(manifestExample.source, 'manifest-card'));
  assert.deepEqual(manifest.publicApi.props.map(prop => prop.name), ['label', 'count', 'heading', 'children']);
  assert.deepEqual(manifest.state.map(state => state.name), ['clicks']);
  assert.deepEqual(manifest.snippets.map(snippet => snippet.name), ['fallback']);
  assert.ok(manifest.publicApi.props.every(prop => prop.required === null && prop.readOnly));
  assert.equal(manifest.publicApi.emittedEvents, null);
  assert.deepEqual(manifest.template.eventHandlers.map(handler => handler.event), ['click']);
  const excerpt = manifestExcerpt(manifest);
  assert.equal(excerpt.schemaVersion, 1);
  assert.equal(excerpt.publicApi.props[1].default.expression, '2');
  assert.deepEqual(excerpt.publicApi.props[2].renderable, { value: true, confidence: 'inferred' });
});

test('the guide does not claim evaluated values or enforced types for dynamic defaults', () => {
  const prop = compiler.manifest(inferredExample.source, 'inferred-label').publicApi.props[0];
  assert.equal(prop.default.expression, 'readLabel()');
  assert.deepEqual(prop.default.typeHint, { kind: 'unknown', confidence: 'unknown' });
  assert.equal(prop.required, null);
  const nonExecuting = inferredExample.source.replace("'From a function'", "(() => { throw new Error('must not execute') })()");
  assert.doesNotThrow(() => compiler.manifest(nonExecuting, 'inferred-label'));
});

test('the displayed invalid example produces the documented code and full Unicode range', () => {
  const report = compiler.check(checkExample.source, checkExample.filename);
  assert.equal(report.schemaVersion, 1);
  assert.deepEqual(report.source, { file: checkExample.filename });
  assert.equal(report.ok, false);
  assert.equal(report.diagnostics.length, 1);
  assert.equal(report.diagnostics[0].code, 'MATE_PROP_READONLY');
  assert.equal(report.diagnostics[0].severity, 'error');
  assert.deepEqual(report.diagnostics[0].range, { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } });
});

test('the documented callback fix keeps props readonly and passes checking and compilation', () => {
  const report = compiler.check(fixedCheckExample.source, fixedCheckExample.filename);
  assert.deepEqual(report, { schemaVersion: 1, source: { file: fixedCheckExample.filename }, ok: true, diagnostics: [] });
  assert.doesNotThrow(() => compiler.compile(fixedCheckExample.source, 'check-counter'));
});
