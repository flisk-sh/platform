// Flisk Search for developers: the keys of its API, and the person's sites in its index (docs/adr/0022). Proving a site and taking one out
// stay on search.flisk.si, so this screen links there.
import { useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { addSite, createSearchKey, readAgain, removeSearchKey, type SearchAnswer, type SearchSite, type SitePages } from '../api.ts';
import { agoOf } from '../days.ts';
import { useProjects } from '../projects.tsx';
import { Problem, ServiceScreen, useAsked, useSure } from '../ServiceScreen.tsx';
import { nextName } from './Keys.tsx';

const SERVICE = { name: 'Flisk Search', url: 'https://search.flisk.si/console', picture: 'search' };
const siteUrl = (id: string) => `${SERVICE.url}/sites/${id}`;

/** "example.com/shop": an address without the parts that say nothing. */
export const shortOf = (address: string) => address.replace(/^https?:\/\//, '').replace(/\/$/, '');
/** Each number is a text of its own, so that each is translated. */
export function countsOf({ isProven, isApp, pages }: SearchSite) {
  if (!isProven) return ['Not read yet: show first that it is yours'];
  if (!pages) return ['No pages yet'];
  return [`Pages in Search: ${pages.in}`, pages.waiting && `Waiting: ${pages.waiting}`, pages.out && `Left out: ${pages.out}`, isApp && 'From Flisk Ship'].filter((t) => typeof t === 'string');
}
const stateOf = ({ state, why }: SitePages['pages'][number]) => {
  if (state === 'in') return 'In Search';
  return state === 'waiting' ? 'Waiting to be read' : `Not in Search: ${why ?? 'we could not read it'}`;
};

/** Read only when somebody opens it. */
function Pages({ site, load }: { site: SearchSite; load: () => Promise<void> }) {
  const asked = useAsked<SitePages>(`/api/sites?site=${encodeURIComponent(site.id)}`);
  const [problem, setProblem] = useState<unknown>(null);
  const again = async (url: string) => {
    setProblem(null);
    try { await readAgain(site.id, url); await Promise.all([asked.load(), load()]); } catch (e) { setProblem(e); }
  };
  if (!asked.data) return <Text color="secondary">{asked.error || 'Loading'}</Text>;
  return (
    <VStack gap={3}>
      <Problem of={problem} />
      {asked.error && <Banner status="warning" title={asked.error} />}
      {!asked.data.pages.length && <Text color="secondary">No pages yet</Text>}
      <List hasDividers edge="flush">
        {asked.data.pages.map((p) => (
          <ListItem key={p.url} label={<Text data-translate="no" wordBreak="break-all">{shortOf(p.url)}</Text>} description={<Text type="supporting" color="secondary">{stateOf(p)}</Text>}
            endContent={p.state === 'waiting' ? undefined : <Button size="sm" label="Read again" aria-label={`Read again: ${shortOf(p.url)}`} clickAction={() => again(p.url)} />} />
        ))}
      </List>
      {asked.data.hasMore && <Text color="secondary">These are the first 100. All of them are in <Link href={siteUrl(site.id)} isExternalLink>Flisk Search</Link>.</Text>}
    </VStack>
  );
}

function Site({ site, load }: { site: SearchSite; load: () => Promise<void> }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <VStack gap={2}>
      <HStack gap={2} vAlign="center" wrap="wrap">
        <StackItem size="fill"><Heading level={3} data-translate="no">{shortOf(site.address)}</Heading></StackItem>
        {!site.isProven && <Badge variant="warning" label="Not proven" />}
        <Button size="sm" label={site.isProven ? 'Manage' : 'Prove it is yours'} aria-label={`${site.isProven ? 'Manage' : 'Prove it is yours'}: ${shortOf(site.address)}`} href={siteUrl(site.id)} target="_blank" rel="noopener" />
      </HStack>
      <Text type="supporting" color="secondary" hasTabularNumbers>{countsOf(site).flatMap((t, i) => (i ? [' · ', t] : [t]))}</Text>
      {site.isProven && <Collapsible trigger={<Text color="secondary">Pages</Text>} isOpen={isOpen} onOpenChange={setIsOpen}>{isOpen && <Pages site={site} load={load} />}</Collapsible>}
    </VStack>
  );
}

function Sites({ sites, load }: { sites: SearchAnswer['sites']; load: () => Promise<void> }) {
  const [url, setUrl] = useState('');
  const [problem, setProblem] = useState<unknown>(null);
  const add = async () => {
    if (!url.trim()) return;
    setProblem(null);
    try { await addSite(url.trim()); setUrl(''); await load(); } catch (e) { setProblem(e); }
  };
  return (
    <VStack gap={5}>
      <VStack gap={0.5}><Heading level={2}>Your sites</Heading><Text color="secondary">Add a site, and people find its pages in Flisk Search</Text></VStack>
      <Problem of={problem} />
      <HStack gap={2} vAlign="end">
        <StackItem size="fill"><TextInput label="Address of your site" value={url} width="100%" type="url" autoComplete="url" onChange={setUrl} placeholder="https://example.com" /></StackItem>
        <Button label="Add" clickAction={add} />
      </HStack>
      {!sites && <Text color="secondary">Your sites did not load. Try again in a minute.</Text>}
      {sites?.map((s) => <Site key={s.id} site={s} load={load} />)}
      <Text color="secondary">Apps on Ship need no proof. You turn them on and off on <Link href="https://ship.flisk.si/" isExternalLink>Ship</Link>, under Links.</Text>
    </VStack>
  );
}

export default function Search() {
  const { practice } = useProjects();
  const asked = useAsked<SearchAnswer>(practice && !practice.active ? '/api/search' : '');
  const [fresh, setFresh] = useState<{ id: string; key: string } | null>(null);
  const { going, problem, setProblem, ask, dialog } = useSure(async (k: SearchAnswer['keys'][number]) => {
    await removeSearchKey(k.id);
    if (fresh?.id === k.id) setFresh(null);
    await asked.load();
  });
  const create = async () => {
    setProblem(null);
    try { setFresh(await createSearchKey(nextName('My key', (asked.data?.keys ?? []).map((k) => k.name)))); await asked.load(); } catch (e) { setProblem(e); }
  };
  return (
    <ServiceScreen title="Search" about="Find pages on the web from your app, and get your own site found" service={SERVICE} asked={asked}
      actions={asked.data && asked.data.keys.length < asked.data.max ? <Button variant={fresh ? 'secondary' : 'primary'} label="Create a key" clickAction={create} /> : undefined}>
      {({ keys, today, sites }) => (
        <>
          <Problem of={problem} />
          {fresh && (
            <Banner status="success" title="Your new key. Copy it now: it is not shown again" description="Keep it on your server, in an environment variable. Never put it in the code of a page." collapsible={false}>
              <CodeBlock width="100%" isWrapped hasLanguageLabel={false} code={fresh.key} />
            </Banner>
          )}
          <Sites sites={sites} load={asked.load} />
          <VStack gap={3}>
            <VStack gap={0.5}><Heading level={2}>Keys</Heading><Text color="secondary" hasTabularNumbers>{`Calls today: ${today.calls} of ${today.limit}`}</Text></VStack>
            {!keys.length && <Text color="secondary">No keys yet. With a key, your app can search the web and read pages.</Text>}
            {keys.length > 0 && (
              <List hasDividers edge="flush">
                {keys.map((k) => (
                  <ListItem key={k.id} label={<Text weight="semibold" data-translate="no">{k.name}</Text>}
                    description={<VStack gap={0.5}><Text type="supporting" color="secondary" data-translate="no" hasTabularNumbers>{`search_…${k.last4}`}</Text><Text type="supporting" color="secondary">{k.lastUsed ? `Last used ${agoOf(k.lastUsed)}` : 'Not used yet'}</Text></VStack>}
                    endContent={<Button size="sm" label="Revoke" aria-label={`Revoke ${k.name}`} onClick={() => ask(k)} />} />
                ))}
              </List>
            )}
            <Text color="secondary">How to call it is in <Link href="/apis">APIs</Link>.</Text>
          </VStack>
          <AlertDialog {...dialog} title="Revoke this key?" cancelLabel="Keep it" actionLabel="Revoke"
            description={`Apps that use ${going?.name ?? ''} stop getting answers at once. It cannot be undone.`} />
        </>
      )}
    </ServiceScreen>
  );
}
