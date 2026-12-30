// What the person used across Flisk in the last 30 days, from the numbers the services keep today (docs/adr/0028 and 0030).
import { lazy, Suspense, type ReactNode } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { LoadingRows } from '../../kit/states.tsx';
import type { AiCost, UsageAnswer } from '../api.ts';
import { shortDay } from '../days.ts';
import { LANG } from '../language.ts';
import { useProjects } from '../projects.tsx';
import { ServiceScreen, useAsked } from '../ServiceScreen.tsx';

const Chart = lazy(() => import('../../kit/Chart.tsx'));

const NO_ANSWER = 'No answer right now';
export const numberOf = (n: number, digits = 0) => n.toLocaleString(LANG === 'uk' ? 'uk' : 'en-GB', { maximumFractionDigits: digits });
/** An estimate, so it says "About". An amount too small to show is not called nothing. */
export const dollarsOf = (usd: number) => (usd > 0 && usd < 0.01 ? 'Under $0.01' : `About $${usd.toFixed(2)}`);

/** Nothing with a price, and something without one: "$0.00" would be wrong. */
export const costOf = ({ usd, unpriced, unknown }: NonNullable<UsageAnswer['computers']>) => (!usd && unpriced + unknown > 0 ? 'Cost not known' : dollarsOf(usd));

/** A cost that nobody could price is not "$0.00". */
export const aiCostOf = ({ usd, isPart }: Pick<AiCost, 'usd' | 'isPart'>) => (!usd && isPart ? 'Cost not known' : dollarsOf(usd));
/** The lines about the cost, under the tokens. */
export const aboutCost = (cost: AiCost | null) => (cost ? [
  !cost.isNone && `What it cost Flisk at list prices: ${aiCostOf(cost)}`,
  cost.usd > 0 && cost.isPart && 'Some of it has no known price and is not in the sum',
  cost.ownTokens > 0 && `Not free, because they ran on your own keys: ${numberOf(cost.ownTokens)}`,
  cost.since && !(cost.isNone && !cost.ownTokens) && `Costs are counted from ${shortDay(cost.since)}`,
] : ['What it cost Flisk: no answer right now']).filter((t) => typeof t === 'string');

/** Chat has no other count, so its tokens begin on that day too, and a 0 says what is not in it. */
export const aboutChat = ({ cost }: NonNullable<UsageAnswer['chat']>) => [
  ...aboutCost({ ...cost, since: null }),
  cost.since && `Tokens and cost are counted from ${shortDay(cost.since)}`,
  'Only answers of the free AI of Flisk are counted, not its backups or your own key',
].filter((t) => typeof t === 'string');

/** The three numbers on top, the same on every Flisk site (flisk-sh/.github ADR-0022). A sum with a part missing is not shown. */
export const totalsOf = ({ ai, search, chat, cost }: Pick<UsageAnswer, 'ai' | 'search' | 'chat' | 'cost'>) => [
  { name: 'Requests', value: ai && search ? numberOf(ai.requests + search.calls) : NO_ANSWER, about: 'Inference and Search' },
  { name: 'Tokens', value: ai && chat ? numberOf(ai.input + ai.output + chat.tokens) : NO_ANSWER, about: 'Inference and Chat' },
  { name: 'Cost', value: cost && chat ? aiCostOf({ usd: cost.usd + chat.cost.usd, isPart: cost.isPart || chat.cost.isPart }) : NO_ANSWER, about: cost?.since ? `Paid by Flisk, counted from ${shortDay(cost.since)}` : 'Paid by Flisk' },
];

/** What the estimate leaves out, each as a sentence of its own. */
export const leftOut = ({ unpriced, unknown, isCut }: NonNullable<UsageAnswer['computers']>) => [
  unknown && `Not in it, because Fleet did not see them stop: ${unknown}`,
  unpriced && `Not in it, because their price is not known: ${unpriced}`,
  isCut && 'Only your last 100 computers are counted',
].filter((t) => typeof t === 'string');

function Row({ name, href, amount, children }: { name: string; href: string; amount: string; children?: ReactNode }) {
  return (
    <ListItem label={<Link href={href} isExternalLink>{name}</Link>} description={children ? <VStack gap={0.5}>{children}</VStack> : undefined}
      endContent={<Text weight="semibold" hasTabularNumbers>{amount}</Text>} />
  );
}
const Note = ({ children }: { children: string }) => <Text type="supporting" color="secondary" hasTabularNumbers>{children}</Text>;
const Head = ({ title, about }: { title: string; about: string }) => <VStack gap={0.5}><Heading level={2}>{title}</Heading><Text color="secondary">{about}</Text></VStack>;

function Totals(data: UsageAnswer) {
  return (
    <Grid columns={{ minWidth: 200, max: 3 }} gap={4}>
      {totalsOf(data).map((t) => (
        <Card key={t.name} padding={4}>
          <VStack gap={1}>
            <Text color="secondary">{t.name}</Text>
            <Text size="2xl" weight="semibold" hasTabularNumbers>{t.value}</Text>
            <Text type="supporting" color="secondary">{t.about}</Text>
          </VStack>
        </Card>
      ))}
    </Grid>
  );
}

function Numbers({ ai, search, computers, cost, chat }: UsageAnswer) {
  return (
    <>
      <Totals ai={ai} search={search} computers={computers} cost={cost} chat={chat} />
      {ai && ai.input + ai.output > 0 && (
        <VStack gap={3}>
          <Heading level={2}>AI tokens for each day</Heading>
          <Suspense fallback={<LoadingRows rows={3} label="Loading" />}>
            <Chart label="AI tokens for each day" kind="bar" height={220} rows={ai.daily.map((d) => ({ at: shortDay(d.date), tokens: d.input + d.output }))} series={[{ key: 'tokens', label: 'Tokens' }]} />
          </Suspense>
        </VStack>
      )}
      <List hasDividers edge="flush" header={<Head title="Free from Flisk" about="You pay nothing for these. They have a daily limit" />}>
        <Row name="Flisk Inference" href="https://inference.flisk.si/" amount={ai ? `Tokens: ${numberOf(ai.input + ai.output)}` : NO_ANSWER}>
          {ai && <><Note>{`Requests: ${numberOf(ai.requests)}`}</Note><Note>{`Input tokens: ${numberOf(ai.input)}`}</Note><Note>{`Output tokens: ${numberOf(ai.output)}`}</Note></>}
          {ai && aboutCost(cost).map((t) => <Note key={t}>{t}</Note>)}
        </Row>
        <Row name="Flisk Chat" href="https://chat.flisk.si/" amount={chat ? `Tokens: ${numberOf(chat.tokens)}` : NO_ANSWER}>
          {chat && aboutChat(chat).map((t) => <Note key={t}>{t}</Note>)}
        </Row>
        <Row name="Flisk Search" href="https://search.flisk.si/console" amount={search ? `Requests: ${numberOf(search.calls)}` : NO_ANSWER} />
      </List>
      <List hasDividers edge="flush" header={<Head title="On your own accounts" about="You pay the provider, and Flisk adds no fee" />}>
        <Row name="Flisk Fleet" href="https://fleet.flisk.si/" amount={computers ? costOf(computers) : NO_ANSWER}>
          {computers && (
            <>
              <Note>{`Computers used: ${numberOf(computers.count)}`}</Note>
              <Note>{`Hours: ${numberOf(computers.hours, 1)}`}</Note>
              <Note>From list prices, with the computers that Flisk Ship started. The bill of your provider is the exact one.</Note>
              {leftOut(computers).map((t) => <Note key={t}>{t}</Note>)}
            </>
          )}
        </Row>
      </List>
      <Text color="secondary">Flisk Code and Flisk Host are not counted here yet.</Text>
    </>
  );
}

export default function Usage() {
  const { practice } = useProjects();
  const asked = useAsked<UsageAnswer>(practice && !practice.active ? '/api/usage' : '');
  return <ServiceScreen title="Usage" about="What you used across Flisk in the last 30 days" asked={asked}>{(data) => <Numbers {...data} />}</ServiceScreen>;
}
