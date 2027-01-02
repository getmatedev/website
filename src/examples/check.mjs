export const checkExample = {
  filename: 'src/check-counter.mate',
  source: 'let { value } = props()\n<button data-label="👋" onclick={value++}>{value}</button>',
};

export const fixedCheckExample = {
  filename: checkExample.filename,
  source: 'let { value = 0, onChange = () => {} } = props()\n<button data-label="👋" onclick={() => onChange(value + 1)}>{value}</button>',
};

export const projectCheckExample = {
  files: [
    { filename: 'src/app.mate', source: '<p>Project example</p>' },
    checkExample,
  ],
  ignoredFiles: [{ filename: 'fixtures/invalid.mate', source: '{#snippet broken()}' }],
  exclusions: ['fixtures'],
};

// Documentation fixture, not a directory-discovery API. Native CLI tests verify
// this complete example report; build-time file facts come from the real checker.
export function projectCheckReport(compiler) {
  const files = projectCheckExample.files.map(file => compiler.check(file.source, file.filename));
  return { schemaVersion: 1, kind: 'project', source: { directory: '.' },
    ok: files.every(file => file.ok), files, diagnostics: [] };
}
