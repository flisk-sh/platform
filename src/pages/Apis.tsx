// The API of every Flisk product, with a request to copy (docs/adr/0022). The list is src/apis.ts.
import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Selector } from '@astryxdesign/core/Selector';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { Empty, Failed } from '../../kit/states.tsx';
import type { Target } from '../api.ts';
import { APIS, codeOf, isExample, NO_API, type Api } from '../apis.ts';
import { say } from '../language.ts';
import { useProjects } from '../projects.tsx';

const has = (q: string, ...texts: string[]) => {
  const all = texts.flatMap((t) => [t, say(t)]).join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => all.includes(w));
};

function One({ api, target }: { api: Api; target: Target }) {
  const code = codeOf(api, target);
  return (
    <VStack gap={4}>
      <HStack gap={4} wrap="wrap">
        {api.key && <Link href={api.key.href} isExternalLink>Get a key</Link>}
        <Link href={api.docs} isExternalLink>{api.isOpenApi ? 'OpenAPI' : 'About this API'}</Link>
      </HStack>
      {api.key && <Text color="secondary">Keep the key on your server. A key in a web page can be read by every visitor.</Text>}
      {isExample(api, target) && (target.site || target.repo) && <Text color="secondary">{api.uses === 'site' ? 'This project has no website, so the sample has an example.' : 'This project has no repository, so the sample has an example.'}</Text>}
      <CodeBlock width="100%" title="Terminal" language="bash" code={code.curl} />
      <CodeBlock width="100%" title="JavaScript" language="javascript" code={code.javascript} />
    </VStack>
  );
}

const Row = ({ api }: { api: Api }) => (
  <VStack gap={0.5}>
    <HStack gap={2} vAlign="center" wrap="wrap"><Text weight="semibold" data-translate="no">{api.name}</Text><Badge label={api.key ? 'Needs a key' : 'No key'} /></HStack>
    <Text color="secondary">{api.does}</Text>
  </VStack>
);

/** The page for one search and one target. */
export function AllApis({ q, onSearch, target }: { q: string; onSearch: (q: string) => void; target: Target }) {
  const apis = APIS.filter((a) => has(q, a.name, a.host, a.does));
  const without = NO_API.filter((p) => has(q, p.name, p.host, p.why));
  return (
    <VStack gap={10}>
      {!apis.length && !without.length && <Empty icon={MagnifyingGlassIcon} title="No API matches" message="Try one word, like search or README." action={<Button label="Show all" onClick={() => onSearch('')} />} />}
      {apis.length > 0 && (
        <CollapsibleGroup type="single" hasDividers>
          {apis.map((a) => <Collapsible key={a.host} value={a.host} trigger={<Row api={a} />}><One api={a} target={target} /></Collapsible>)}
        </CollapsibleGroup>
      )}
      {without.length > 0 && (
        <VStack gap={3}>
          <Heading level={2}>Products without an API</Heading>
          <List hasDividers edge="flush">{without.map((p) => <ListItem key={p.host} label={<Text data-translate="no">{p.name}</Text>} description={<Text color="secondary">{p.why}</Text>} />)}</List>
        </VStack>
      )}
    </VStack>
  );
}

export default function Apis() {
  const { projects, error, load } = useProjects();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string>();
  const project = projects?.find((p) => p.id === picked) ?? projects?.[0];
  return (
    <Page title="APIs" about="One request to copy for every Flisk product" width="mixed"
      bar={<TextInput label="Search APIs" isLabelHidden type="search" placeholder="Search APIs" startIcon="search" value={q} onChange={setQ} hasClear width="100%" />}>
      <VStack gap={6}>
        {error && !projects?.length && <Failed message={error} onRetry={load} />}
        {project && <Selector label="Fill in the samples with" value={project.id} onChange={setPicked} options={(projects ?? []).map((p) => ({ value: p.id, label: p.name }))} />}
        <AllApis q={q} onSearch={setQ} target={{ site: project?.site ?? '', repo: project?.repo ?? '' }} />
      </VStack>
    </Page>
  );
}
