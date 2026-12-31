// What the assistant can do on this site. The visitor's own AI model calls these tools, and they run here in the page,
// so the site needs no server. Every answer the assistant gives about the programme comes from them.

import type { ApprovalPolicy, ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { AWARDS, AWARD_STEPS, EVENT, GLOSSARY, PILLARS, SESSIONS, SPEAKERS, TRACKS, sessionById, trackName } from './data.ts';
import type { Session } from './data.ts';
import { navigate } from './router.ts';
import { PAGES, isPage } from './routes.ts';
import { minutes, schedule } from './schedule.ts';

const sessionId = { type: 'string', description: 'The id of a session, as search_sessions returns it' };
const time = { type: 'string', pattern: '^\\d{2}:\\d{2}$' };

const definitions: ToolDefinition[] = [
  {
    name: 'search_sessions',
    description: 'Search the conference programme. Every filter is optional. Returns the matching sessions in time order.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Words to look for in the title, summary, speaker or track' },
        track: { type: 'string', enum: ['plenary', ...TRACKS.map((track) => track.id)] },
        pillar: { type: 'string', enum: PILLARS.map((pillar) => pillar.id) },
        format: { type: 'string', enum: ['Talk', 'Workshop', 'Panel'] },
        starts_from: { ...time, description: 'Earliest start, such as 13:30' },
        ends_by: { ...time, description: 'Latest end, such as 16:00' },
        only_free: { type: 'boolean', description: 'Leave out sessions that clash with the schedule' },
      },
    },
  },
  {
    name: 'get_info',
    description: 'Read what the site says about its speakers, awards, ESG terms or focus areas.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: { about: { type: 'string', enum: ['speakers', 'awards', 'terms', 'focus_areas'] } },
      required: ['about'],
    },
  },
  {
    name: 'open_page',
    description: 'Show the visitor a page of this site. Use it when they ask to see something, or when a page answers better than words.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string', enum: PAGES.map((page) => page.path) } },
      required: ['path'],
    },
  },
  {
    name: 'get_schedule',
    description: "Read the visitor's current schedule.",
    annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'add_sessions',
    description: 'Add sessions to the schedule. A session that clashes with one already there is not added, and the result names the clash.',
    inputSchema: {
      type: 'object',
      properties: { ids: { type: 'array', items: sessionId, minItems: 1 } },
      required: ['ids'],
    },
  },
  {
    name: 'swap_session',
    description: 'Add one session in place of whatever it clashes with. The visitor confirms this on a card first.',
    inputSchema: { type: 'object', properties: { id: sessionId }, required: ['id'] },
  },
  {
    name: 'remove_session',
    description: 'Take one session off the schedule. The visitor confirms this on a card first.',
    inputSchema: { type: 'object', properties: { id: sessionId }, required: ['id'] },
  },
];

const brief = (session: Session) => ({
  id: session.id,
  title: session.title,
  speaker: session.speaker,
  when: `${session.start} to ${session.end}`,
  track: trackName(session.track),
  pillar: session.pillar,
  format: session.format,
  summary: session.summary,
});

function find(id: unknown): Session {
  const session = typeof id === 'string' ? sessionById(id) : undefined;
  if (!session) {
    throw new Error(`No session has the id ${JSON.stringify(id)}. Use search_sessions to find the right id.`);
  }
  return session;
}

function search(args: Record<string, unknown>) {
  const words = String(args.text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const score = (session: Session) => {
    const text = [session.title, session.summary, session.speaker, trackName(session.track), session.pillar, session.format]
      .join(' ').toLowerCase();
    return words.filter((word) => text.includes(word)).length;
  };
  const found = SESSIONS.filter((session) =>
    (!args.track || session.track === args.track)
    && (!args.pillar || session.pillar === args.pillar)
    && (!args.format || session.format === args.format)
    && (!args.starts_from || minutes(session.start) >= minutes(String(args.starts_from)))
    && (!args.ends_by || minutes(session.end) <= minutes(String(args.ends_by)))
    && (!args.only_free || !schedule.clashWith(session))
    && (words.length === 0 || score(session) > 0));
  // The closest matches first. A sort keeps programme order between equal scores.
  return found.sort((a, b) => score(b) - score(a)).map(brief);
}

function run(name: string, args: Record<string, unknown>): unknown {
  switch (name) {
    case 'search_sessions': {
      const sessions = search(args);
      return sessions.length > 0 ? { sessions } : { sessions, note: 'Nothing matches. Try fewer filters.' };
    }
    case 'get_info':
      switch (args.about) {
        case 'speakers': return { speakers: SPEAKERS };
        case 'awards': return { awards: AWARDS, how_to_enter: AWARD_STEPS };
        case 'terms': return { terms: GLOSSARY };
        case 'focus_areas': return { focus_areas: PILLARS };
        default: throw new Error('Ask about speakers, awards, terms or focus_areas.');
      }
    case 'open_page': {
      const path = String(args.path);
      if (!isPage(path)) {
        throw new Error(`There is no page at ${path}.`);
      }
      navigate(path);
      return { opened: path };
    }
    case 'get_schedule':
      return { sessions: schedule.sessions().map(brief) };
    case 'add_sessions': {
      // Every id is checked before anything changes.
      const sessions = (Array.isArray(args.ids) ? args.ids : [args.ids]).map(find);
      const added: string[] = [];
      const notAdded: { title: string; clashes_with: string }[] = [];
      for (const session of sessions) {
        const clash = schedule.add(session);
        if (clash) {
          notAdded.push({ title: session.title, clashes_with: clash.title });
        } else {
          added.push(session.title);
        }
      }
      return { added, not_added: notAdded };
    }
    case 'swap_session': {
      const session = find(args.id);
      const before = schedule.sessions();
      schedule.swapIn(session);
      const now = schedule.ids();
      return { added: session.title, removed: before.filter(({ id }) => !now.includes(id)).map(({ title }) => title) };
    }
    case 'remove_session': {
      const session = find(args.id);
      if (!schedule.ids().includes(session.id)) {
        return { note: `${session.title} is not on the schedule.` };
      }
      schedule.remove(session.id);
      return { removed: session.title };
    }
    default:
      throw new Error(`There is no tool named ${name}.`);
  }
}

export const conferenceTools: ToolSource = {
  listTools: async () => definitions,
  callTool: async (name, args) => JSON.stringify(run(name, args)),
};

export const TOOL_LABELS: Record<string, string> = {
  search_sessions: 'Search the programme',
  get_info: 'Read the site',
  open_page: 'Open a page',
  get_schedule: 'Check your schedule',
  add_sessions: 'Add to your schedule',
  swap_session: 'Swap a session',
  remove_session: 'Remove a session',
};

// Adding into a free slot runs at once. Anything that takes a session away waits for the visitor.
export const APPROVAL: ApprovalPolicy = {
  mode: 'trust',
  rules: [
    { tool: 'swap_session', effect: 'ask' },
    { tool: 'remove_session', effect: 'ask' },
  ],
};

export const SYSTEM = [
  `You are the programme assistant for ${EVENT.name}, a sample half day event in Lagos on ${EVENT.date}, 08:30 to 14:30, about environmental, social and governance (ESG) practice in small businesses.`,
  `Its three tracks run side by side: ${TRACKS.map((track) => track.name).join('; ')}. The opening and closing sessions are for everyone.`,
  'Always use search_sessions before you mention a session. Never invent sessions, speakers or times.',
  'When the visitor asks for a plan, search first, then add the sessions with add_sessions, then say in one or two sentences what you chose and why. Include the opening and closing sessions unless they cannot attend them.',
  'When a session clashes, name both sessions and ask which one they prefer. Use swap_session only once they have chosen.',
  'Use get_info for speakers, awards and ESG terms. When the visitor asks to see something, open its page with open_page.',
  'The page draws the sessions you add as cards, so do not repeat their times and tracks as a list.',
  'Keep answers short and plain. Explain any ESG term in a few words the first time you use it. Do not use em dashes. You only know what your tools return: for tickets, travel or anything else, say this is a demo event.',
].join('\n');
