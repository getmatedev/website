import { checkExample, fixedCheckExample } from './check.mjs';

export const repairExamples = [
  {
    id: 'readonly', title: 'Choose who owns the state', filename: checkExample.filename,
    source: checkExample.source, fixedSource: fixedCheckExample.source,
    code: 'MATE_PROP_READONLY', planId: 'readonly-prop-write',
    choice: 'This example chooses a callback-based owner update. The new default callback is a no-op until a parent supplies one; it is an explicit example decision, not a generated edit.',
  },
  {
    id: 'arity', title: 'Choose the intended argument', filename: 'src/greeting.mate',
    source: '{#snippet greeting(person)}<p>Hello {person}</p>{/snippet}\n<main>{@render greeting()}</main>',
    fixedSource: "{#snippet greeting(person)}<p>Hello {person}</p>{/snippet}\n<main>{@render greeting('Ada')}</main>",
    code: 'MATE_RENDER_ARITY', planId: 'snippet-arity-mismatch',
    choice: "Here the caller deliberately supplies 'Ada'. The plan reports the missing parameter, but choosing its value requires application context.",
  },
  {
    id: 'shadow', title: 'Choose the encapsulation mode', filename: 'src/shadow-choice.mate',
    source: '<!-- mate:shadow=invalid -->\n<section>Encapsulation choice</section>',
    fixedSource: '<!-- mate:shadow=open -->\n<section>Encapsulation choice</section>',
    code: 'MATE_SHADOW_MODE', planId: 'invalid-shadow-mode',
    choice: 'This example deliberately chooses an open shadow root. Light DOM and a closed shadow root are also valid choices with different behavior; the plan does not select one for you.',
  },
];

export const unsupportedRepairExample = { filename: 'src/unknown-render.mate', source: '<main>{@render missing()}</main>' };
