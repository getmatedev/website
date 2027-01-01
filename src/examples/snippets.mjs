export const localSnippet = {
  filename: 'src/app.mate',
  source: `let count = 0

{#snippet counter(label)}
  <button onclick={count++}>{label}: {count}</button>
{/snippet}

<section>
  {@render counter('First')}
  {@render counter('Second')}
</section>`,
};

export const cardSnippet = {
  filename: 'src/card.mate',
  source: `let { heading, children } = props()

<article>
  <header>
    {#if heading}
      {@render heading()}
    {else}
      <h2>Untitled card</h2>
    {/if}
  </header>
  {@render children?.()}
</article>`,
};

export const parentSnippet = {
  filename: 'src/app.mate',
  source: `import { Card } from './card.mate'
let count = 0

{#snippet heading()}
  <h2>Shared count: {count}</h2>
{/snippet}

<Card heading={heading}>
  <p>Children see the parent's count: {count}</p>
  <button onclick={count++}>Increment</button>
</Card>`,
};
