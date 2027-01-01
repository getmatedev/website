import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { Matec } from '@getmate/mate';
import { localSnippet, cardSnippet, parentSnippet } from '../src/examples/snippets.mjs';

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
