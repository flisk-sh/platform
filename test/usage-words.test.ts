// The Usage screen keeps the shared glossary's words (flisk-sh/.github ADR-0022), each with its Ukrainian line.
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('the Usage screen says Requests, Input tokens and Output tokens', () => {
  const page = read('../src/pages/Usage.tsx');
  const uk = read('../src/uk-words.ts');
  for (const word of ['Requests', 'Input tokens', 'Output tokens']) {
    expect(page).toContain(`\`${word}: \${`);
    expect(uk).toContain(`'${word}: {}':`);
  }
  for (const old of ['Calls:', 'Tokens you sent', 'Tokens in the answers']) expect(page).not.toContain(old);
});

test('the three numbers on top have their Ukrainian lines', () => {
  const uk = read('../src/uk-words.ts');
  for (const word of ['Requests', 'Tokens', 'Cost', 'Inference and Search', 'Inference and Chat', 'Paid by Flisk']) expect(uk).toMatch(new RegExp(`\\n  '?${word}'?:`));
});
