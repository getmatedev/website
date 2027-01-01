export const checkExample = {
  filename: 'src/check-counter.mate',
  source: 'let { value } = props()\n<button data-label="👋" onclick={value++}>{value}</button>',
};

export const fixedCheckExample = {
  filename: checkExample.filename,
  source: 'let { value = 0, onChange = () => {} } = props()\n<button data-label="👋" onclick={() => onChange(value + 1)}>{value}</button>',
};
