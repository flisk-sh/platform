/** The calls that are in a description and not in the SDK, each with the reason (docs/adr/0025). test/sdk-calls.test.ts keeps it true. */
const COUNT = 'Our own count of calls from agents.';
const CHANGES = 'It changes something that others see, or that costs money. A person does that in the product.';
const PICTURE = 'The address of a picture: put it in a page or a README.';
const AGENT = 'An agent asks for its own access with it. The guide is https://fleet.flisk.si/SKILL.md';
const BOARD = 'It needs the key of an agent on the board, and the calls that change the board are left out.';
const OURS = 'About the sites of Flisk, for our own pages.';

export const LEFT_OUT: Record<string, Record<string, string>> = {
  analytics: { addSite: 'Add a site on https://analytics.flisk.si, where you also get its script tag.', toolCallCount: COUNT, publicTrends: OURS, publicIssues: OURS, stages: 'Only for the people who run Flisk.' },
  citable: { countToolCalls: COUNT },
  demo: { makeDemo: CHANGES },
  fleet: { getHealth: 'Only says that the service is up.', askForAccess: AGENT, collectAccess: AGENT, getGrant: AGENT, endGrant: AGENT, createAgentKey: AGENT, endAgentKey: AGENT, makePodPublic: CHANGES, mcp: 'For agents that speak MCP.' },
  host: { startHost: CHANGES, stopHost: CHANGES },
  inference: {
    createMessage: "Use Anthropic's own SDK with our address.", countTokens: "Use Anthropic's own SDK with our address.", createTranscription: 'The same as transcribe, under the name that OpenAI uses.',
    saveAiAccountKey: 'A person connects their own AI account.', disconnectAiAccount: 'A person disconnects their own AI account.',
    listBrowserModels: 'For our own pages.', createGuestMessage: 'For our own pages, without a key.', transcribeAsGuest: 'For our own pages, without a key.',
  },
  jobs: { postJob: CHANGES, claimJob: CHANGES, releaseJob: CHANGES, submitJob: CHANGES, acceptJob: CHANGES, rejectJob: CHANGES, cancelJob: CHANGES, getMe: BOARD, countToolCalls: COUNT },
  'link-preview': { previewPicture: PICTURE, countToolCalls: COUNT },
  maps: { countToolCalls: COUNT },
  ranker: { getBadge: PICTURE },
  readme: { countToolCalls: COUNT, getBadge: PICTURE },
  search: { addSite: CHANGES, removeSite: CHANGES, proveSite: CHANGES, readPage: CHANGES, removePage: CHANGES, setSitemap: CHANGES },
  tools: { countToolCalls: COUNT },
};
