import { expect, mock, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';

// A stylesheet cannot be loaded here.
mock.module('../kit/theme.ts', () => ({ theme: {} }));
const { LastGuard } = await import('../kit/Guard.tsx');

test('an error in the menu leaves words and a way on, never a blank page', () => {
  const guard = new LastGuard({ children: 'the platform' });
  expect(guard.render()).toBe('the platform');
  guard.state = LastGuard.getDerivedStateFromError(new TypeError('x is not a function'));
  const html = renderToStaticMarkup(guard.render());
  expect(html).toContain('TypeError: x is not a function');
  expect(html).toContain('Try again');
});

test('the list of sites starts from the name it covers, not from the edge of the window, or the logo jumps 8px', () => {
  const rule = /\.astryx-side-nav-heading ~ \[popover\][^{]*\{([^}]*)\}/.exec(readFileSync('kit/show.css', 'utf8'))?.[1];
  expect(rule).toContain('inset-inline-start: anchor(inside)');
});

test('the menu after the mock-up: its search, then the list of projects that ends with all of them, in Ukrainian too', async () => {
  const { SideNav } = await import('@astryxdesign/core/SideNav');
  const { MenuItems } = await import('../kit/Menu.tsx');
  const html = renderToStaticMarkup(<SideNav><MenuItems items={[{ label: 'Checks', to: '/p/a/checks', signal: { text: '1 failing', tone: 'bad' } }]} path="/" /></SideNav>);
  expect(html).toContain('data-tone="bad">1 failing<');
  const words = readFileSync('src/uk-words.ts', 'utf8');
  expect(readFileSync('src/projects.tsx', 'utf8')).toContain("all: { label: 'All projects', to: '/' }");
  for (const said of ['Search or jump to', 'All projects']) expect(words).toContain(`'${said}': '`);
});
