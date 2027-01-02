// Why a deploy failed (docs/adr/0018). The lines on the left are written by flisk-sh/ship: src/app-kinds.js, src/deploy.js, src/pod.js.
import { expect, test } from 'bun:test';
import { whyFailed } from '../src/deploy-reason.ts';
import { translator } from '../src/translate.ts';
import { words } from '../src/uk-words.ts';

const uk = translator(words);
test.each([
  ['start failed: TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".ts" for /app/server/index.ts', 'file type that Node cannot run'],
  ['start failed: TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".tsx" for /app/main.tsx', 'file type that Node cannot run'],
  ["clone failed: fatal: could not read Username for 'https://github.com'", 'from GitHub'],
  ['nothing to run: ship starts a repo with a package.json start script, or builds one with a build script and an index.html, and this repo has neither', 'nothing to start'],
  ['the API in api has no package.json with a start script: Ship runs JavaScript and TypeScript APIs only, for now', 'has no start script'],
  ['the website in web has no build script and index.html: Ship runs a website together with its API only when Vite builds it, for now', 'needs a build script'],
  ['build made no dist, build or out folder with an index.html', 'result was not found'],
  ['build failed: Could not resolve entry module "index.html".', 'did not find index.html'],
  ['build failed: Could not resolve entry module "./index.html".', 'did not find index.html'],
  ['build failed: Could not resolve entry module "src/main.ts".', 'did not find a file or a package'],
  ['start failed: Error [ERR_REQUIRE_ESM]: require() of ES Module not supported', 'written only as an ES module'],
  ['start failed: Error: listen EADDRINUSE: address already in use :::3000', 'port that another program already uses'],
  ['flisk up failed: OSError: [Errno 98] Address already in use', 'port that another program already uses'],
  ['start failed: Error: EADDRINUSEX', 'did not start'],
  ['build failed: npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync.', 'does not match package.json'],
  ['build failed: ERR_PNPM_OUTDATED_LOCKFILE Cannot install with frozen-lockfile because pnpm-lock.yaml is not up to date with package.json', 'pnpm-lock.yaml does not match package.json'],
  ['build failed: npm error code EJSONPARSE, Failed to parse JSON at package.json, Unexpected token } in JSON', 'package.json has a mistake in its JSON'],
  ['build failed: npm ERR! code EJSONPARSE\nnpm ERR! path /app/package.json', 'package.json has a mistake in its JSON'],
  ['build failed: npm error code EJSONPARSE, Failed to parse JSON at package-lock.json', 'ended with an error'],
  ['build failed: npm error code EINTEGRITY, sha512-abc integrity checksum failed', 'did not match its checksum'],
  ['build failed: npm error code ERESOLVE', 'need different versions of the same package'],
  ['build failed: npm ERR! code ERESOLVE', 'need different versions of the same package'],
  ['build failed: npm error code E401, npm error 401 Unauthorized - GET https://registry.npmjs.org/private-package', 'npm registry rejected authentication'],
  ['build failed: npm ERR! code E401\nnpm ERR! Unable to authenticate', 'npm registry rejected authentication'],
  ['build failed: Error: HTTP 401 from another service', 'ended with an error'],
  ["build failed: EACCES: permission denied, open '/app/dist/index.html'", 'did not have permission'],
  ['build failed: npm error engine Unsupported engine: wanted: {"node":">=20"} (current: {"node":"18.19.0"})', 'newer Node version'],
  ['build failed: Error: error:0308010C:digital envelope routines::unsupported ERR_OSSL_EVP_UNSUPPORTED', 'NODE_OPTIONS=--openssl-legacy-provider'],
  ['build failed: Error: error:0308010C:digital envelope routines::unsupported', 'NODE_OPTIONS=--openssl-legacy-provider'],
  ['build failed: Error: ERR_OSSL_EVP_UNSUPPORTED_CUSTOM', 'ended with an error'],
  ['build failed: npm error code ENOTFOUND, getaddrinfo ENOTFOUND registry.npmjs.org', 'could not reach the package registry'],
  ['build failed: npm error code ENETUNREACH, network request to https://registry.npmjs.org failed', 'could not reach the network'],
  ['build failed: fetching dependencies\nError: connect ENETUNREACH 192.0.2.1:443', 'could not reach the network'],
  ['build failed: Error: the ENETUNREACH_RETRY setting is invalid', 'ended with an error'],
  ['build failed: npm error code ERESOLVEX', 'ended with an error'],
  // npm only warns about the engine and goes on: the failure is the later line.
  ['build failed: npm warn EBADENGINE Unsupported engine\nvite v7 building\nsh: 1: tsc: not found', 'not installed'],
  ['build failed: sh: 1: vite: not found', 'not installed'],
  ["build failed: Error: ENOENT: no such file or directory, open 'src/data/products.json'", 'reads a file that is not in the repository'],
  ["build failed: Error: ENOENT: no such file or directory, open 'src\\data\\products.json'", 'reads a file that is not in the repository'],
  ['build failed: Error: spawn vite ENOENT', 'ended with an error'],
  ["build failed: Error: ENOENT: no such file or directory, scandir 'src/data'", 'ended with an error'],
  ["build failed: Error: Cannot find module './App.jsx'", 'did not find a file'],
  ['build failed: FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory', 'more memory'],
  ['build failed: exit 1', 'ended with an error'],
  ['build failed: SyntaxError: await is only valid in async functions and the top level bodies of modules', 'Move await into an async function'],
  ['build failed: /app/build.js:5\nSyntaxError: await is only valid in async functions', 'Move await into an async function'],
  ['build failed: Error: timed out waiting for async functions', 'ended with an error'],
  ['jekyll build failed: Liquid Exception', 'ended with an error'],
  ['build did not finish in time', 'took too long'],
  ['build failed to start: fleet answered 524', 'a step of Ship'],
  ['start failed: error: the api uses port 3000, which the website needs; give it another port in api/service.json and vite.config.ts', 'same port'],
  ['start failed: error: the api did not answer on port 4000/ in time', 'did not answer in time'],
  ['start failed: Error: APP_PASSWORD is missing', 'did not start'],
  ['health check timed out after 40 tries', 'PORT variable'],
  ['start pod failed: fleet answered 402', 'did not start a computer'],
  ['this provider cannot give a public link', 'Choose another provider'],
  ['share failed: no url', 'a step of Ship'],
  ['writing app secrets failed: exit 1', 'a step of Ship'],
])('%s', (line, says) => {
  const why = whyFailed(line);
  expect(why).toContain(says);
  expect(uk(why ?? '')).toMatch(/\p{Script=Cyrillic}/u);
});

test('an error that is not known gets no explanation', () => {
  for (const line of [undefined, null, '', 'Sevalla returned no public domain', 'something new']) expect(whyFailed(line)).toBeUndefined();
});
