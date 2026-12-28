// A page that breaks in the browser reaches Flisk Traces (flisk-sh/gel ADR 0098): the page loads the reporter and the Worker serves it.
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import worker from '../worker/index';

test('the page loads the reporter, and the Worker serves it', async () => {
  expect(readFileSync('index.html', 'utf8')).toContain('<script src="/api/trace.js" defer></script>');
  const res = await worker.fetch(new Request('https://platform.flisk.si/api/trace.js'), {} as never, {} as never);
  expect(await res.text()).toContain("sendBeacon('/api/trace'");
});
