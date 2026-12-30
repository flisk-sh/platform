// One file for each address of this portal, made from index.html at the end of a build. Without them every wrong address answered 200 with
// the front page, so a dead link looked alive to search engines and to our own checks. As files the pages still cost no Worker request.
import type { Plugin } from 'vite';

/** The pages with a fixed address: each gets its own canonical link. test/pages.test.ts keeps the list equal to portal.config.tsx. */
export const PAGES = ['/start', '/new', '/check', '/chat', '/deploy', '/checks', '/keys', '/visitors', '/computers', '/agents', '/search', '/usage', '/services', '/developers', '/apis', '/practice', '/compare'];
/** The first part of the addresses that end in a name, such as /p/:id. public/_redirects answers them with this file. */
export const NAMED = ['/p'];

const CANONICAL = /<link rel="canonical" href="(https:\/\/[^/"]+)\/">\n/;

/** Pure: the files to write beside index.html. */
export function pageFiles(index: string): Record<string, string> {
  const origin = CANONICAL.exec(index)?.[1];
  if (!origin) throw new Error('index.html has no canonical link to the front page.');
  const files: Record<string, string> = {};
  for (const page of PAGES) files[`${page.slice(1)}.html`] = index.replace(CANONICAL, `<link rel="canonical" href="${origin}${page}">\n`);
  // The address of these pages is not known here, so they name none. A wrong address shows the portal, which says that the page is missing.
  for (const page of NAMED) files[`${page.slice(1)}.html`] = index.replace(CANONICAL, '');
  files['404.html'] = index.replace(CANONICAL, '<meta name="robots" content="noindex">\n');
  return files;
}

export const pages = (): Plugin => ({
  name: 'portal-pages',
  apply: 'build',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const index = bundle['index.html'];
    if (index?.type !== 'asset') throw new Error('The build made no index.html.');
    const html = typeof index.source === 'string' ? index.source : new TextDecoder().decode(index.source);
    for (const [fileName, source] of Object.entries(pageFiles(html))) this.emitFile({ type: 'asset', fileName, source });
  },
});
