// The agents a person connected to Flisk Connectors, what they did and what waits for a yes (docs/adr/0021). It only reads: a yes, a no
// and a disconnect are on account.flisk.si. The servers a person keeps are in their own browser, on mcps.flisk.si.
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import { Cover, Covers } from '../../kit/Show.tsx';
import { Empty } from '../../kit/states.tsx';
import type { Agent, AgentsAnswer } from '../api.ts';
import { agoOf, dayOf } from '../days.ts';
import { useProjects } from '../projects.tsx';
import { ServiceScreen, useAsked } from '../ServiceScreen.tsx';

const SERVICE = { name: 'Flisk Connectors', url: 'https://account.flisk.si/', picture: 'connectors' };
const CONNECT = 'https://mcps.flisk.si/#one';
const PLACES = [
  { title: 'My cabinet', picture: 'library', color: 'teal', href: 'https://mcps.flisk.si/cabinet/', text: 'The servers you keep in this browser, and one block that adds them all' },
  { title: 'All MCP servers', picture: 'awesome', color: 'orange', href: 'https://mcps.flisk.si/', text: 'By Flisk and by the companies themselves, each with one line to copy' },
  { title: 'One address for all of Flisk', picture: 'connectors', color: 'blue', href: CONNECT, text: 'Sign in once, and tick what the agent may use' },
] as const;

/** When the agent was last here, and how much it did today. */
export const activityOf = (a: Agent) => [a.lastUsed ? `Last used ${agoOf(a.lastUsed)}` : 'Not used yet', `Calls today: ${a.callsToday}`, `Connected on ${dayOf(a.created)}`].join(' · ');

const Waiting = ({ waiting }: { waiting: AgentsAnswer['waiting'] }) => (
  <List hasDividers edge="flush" header={<VStack gap={0.5}><Heading level={2}>Waiting for your yes</Heading><Text color="secondary">Without it, nothing happens</Text></VStack>}>
    {waiting.map((w) => (
      <ListItem key={`${w.expires} ${w.summary}`} label={<Text weight="semibold" data-translate="no">{w.summary}</Text>}
        description={<Text type="supporting" color="secondary" data-translate="no">{w.connector}</Text>}
        endContent={<Button size="sm" label="Answer" aria-label={`Answer: ${w.summary}`} href="https://account.flisk.si/waiting" target="_blank" rel="noopener" />} />
    ))}
  </List>
);

const Calls = ({ recent }: { recent: Agent['recent'] }) => (
  <List hasDividers edge="flush">
    {recent.map((r, i) => (
      <ListItem key={`${r.at} ${i}`} label={<Text data-translate="no">{r.connector ?? SERVICE.name}</Text>}
        description={<Text type="supporting" color="secondary" data-translate="no" wordBreak="break-all">{r.action}</Text>}
        endContent={<HStack gap={2} vAlign="center">{r.failed && <Badge variant="error" label="Did not work" />}<Text type="supporting" color="secondary">{agoOf(r.at)}</Text></HStack>} />
    ))}
  </List>
);

const One = ({ agent: a }: { agent: Agent }) => (
  <VStack gap={3}>
    <VStack gap={0.5}>
      <Heading level={3} data-translate="no">{a.name}</Heading>
      <Text type="supporting" color="secondary" hasTabularNumbers>{activityOf(a)}</Text>
    </VStack>
    <HStack gap={1} wrap="wrap">{a.connectors.map((c) => <Badge key={c} label={c} data-translate="no" />)}</HStack>
    {a.recent.length > 0 && <Collapsible trigger={<Text color="secondary">Last calls</Text>} defaultIsOpen={false}><Calls recent={a.recent} /></Collapsible>}
  </VStack>
);

const Places = () => (
  <VStack gap={5}>
    <Heading level={2}>Add more tools</Heading>
    <Covers columns={3}>
      {PLACES.map((p) => <Cover key={p.title} title={p.title} href={p.href} isExternal picture={p.picture} color={p.color}><Text color="secondary">{p.text}</Text></Cover>)}
    </Covers>
  </VStack>
);

export default function Mcp() {
  const { practice } = useProjects();
  const asked = useAsked<AgentsAnswer>(practice && !practice.active ? '/api/agents' : '');
  const manage = <Button label="Manage" aria-label="Manage: Flisk Account" href={SERVICE.url} target="_blank" rel="noopener" />;
  return (
    <ServiceScreen title="MCP" about="Your agents, what they did, and what waits for you" service={SERVICE} asked={asked} actions={manage}>
      {({ agents, waiting }) => (<>
        {waiting.length > 0 && <Waiting waiting={waiting} />}
        {agents.length === 0
          ? <Empty icon={CpuChipIcon} title="No agent is connected" message="Add one address to Claude, Cursor or another app and sign in. It appears here with what it did." action={<Button variant="primary" label="Connect an agent" href={CONNECT} target="_blank" rel="noopener" />} />
          : <VStack gap={6}><Heading level={2}>Your agents</Heading>{agents.map((a) => <One key={`${a.name} ${a.created}`} agent={a} />)}</VStack>}
        <Places />
      </>)}
    </ServiceScreen>
  );
}
