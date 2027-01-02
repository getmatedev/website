import { checkExample } from './check.mjs';

export const graphExample = {
  filename: 'src/graph-card.mate',
  source: `import Card from './card.mate'
let { label = 'Ada', children } = props()

{#snippet row(value)}
  <p>{value}: {label}</p>
{/snippet}

<Card>
  {@render row(label)}
  {@render children?.()}
</Card>`,
};

export const invalidGraphExample = checkExample;
