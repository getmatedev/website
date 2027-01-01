export const manifestExample = {
  filename: 'manifest-card.mate',
  source: `let clicks = 0
let { label = 'Hello', count = 2, heading = fallback, children } = props()

{#snippet fallback()}
  <h2>Default heading</h2>
{/snippet}

<section>
  {@render heading?.()}
  <button onclick={clicks++}>{label}: {clicks}</button>
  <p>Configured count: {count}</p>
  {@render children?.()}
</section>`,
};

export const inferredExample = {
  filename: 'inferred-label.mate',
  source: `const readLabel = () => 'From a function'
let { label = readLabel() } = props()

<p>{label}</p>`,
};

// A readable excerpt, not a replacement schema or an evaluated default value.
export function manifestExcerpt(manifest) {
  return {
    schemaVersion: manifest.schemaVersion,
    component: manifest.component,
    publicApi: {
      props: manifest.publicApi.props.map(prop => ({
        name: prop.name,
        readOnly: prop.readOnly,
        required: prop.required,
        default: prop.default && { expression: prop.default.expression, typeHint: prop.default.typeHint },
        renderable: prop.renderable,
      })),
      emittedEvents: manifest.publicApi.emittedEvents,
    },
  };
}
