// The programme of TableMark Conference, a sample ESG event. The event, its speakers and its sessions are invented for this demo.

export type TrackId = 'plenary' | 'climate' | 'finance' | 'circular';
export type Pillar = 'Environmental' | 'Social' | 'Governance';
export type Format = 'Talk' | 'Panel' | 'Workshop';

export interface Session {
  id: string;
  title: string;
  speaker: string;
  start: string;
  end: string;
  track: TrackId;
  pillar: Pillar;
  format: Format;
  summary: string;
}

export const EVENT = {
  name: 'TableMark Conference',
  iso: '2027-11-18',
  date: 'Thursday 18 November 2027',
  time: '8:30 AM to 2:30 PM',
  venue: 'Victoria Island, Lagos',
  opens: '2027-11-18T08:30:00+01:00',
};

export const TRACKS: { id: Exclude<TrackId, 'plenary'>; name: string; short: string; summary: string }[] = [
  { id: 'climate', name: 'Climate Action & Net-Zero Strategies', short: 'Climate Action',
    summary: 'Cutting emissions, planning for a changing climate and making commitments a business can keep.' },
  { id: 'finance', name: 'Sustainable Finance & Impact Investing', short: 'Sustainable Finance',
    summary: 'Finding credit, grants and investors for growth that is good for people and the planet.' },
  { id: 'circular', name: 'Circular Economy & Sustainable Supply Chains', short: 'Circular Economy',
    summary: 'Wasting less, using resources well and buying from suppliers who treat people fairly.' },
];

export const SPEAKERS = [
  { name: 'Adaeze Nwoko', role: 'Climate policy adviser' },
  { name: 'Tunde Bakare-Cole', role: 'Impact investor' },
  { name: 'Halima Sani-Rufai', role: 'Factory owner' },
  { name: 'Emeka Oduya', role: 'Solar engineer' },
  { name: 'Folake Ajanaku', role: 'Supply chain lead' },
];

export const BREAKS = [
  { name: 'Registration', start: '08:30', end: '09:00' },
  { name: 'Lunch', start: '13:00', end: '13:45' },
];

type Row = [string, string, string, string, string, TrackId, Pillar, Format, string];
const rows: Row[] = [
  ['opening', 'Green, resilient and profitable', 'Adaeze Nwoko', '09:00', '09:45', 'plenary', 'Governance', 'Talk', 'Why small businesses gain the most when they start early on ESG.'],
  ['energy-bill', 'Cut your energy bill first', 'Emeka Oduya', '10:00', '10:45', 'climate', 'Environmental', 'Talk', 'Five checks that lower costs and emissions in a small factory.'],
  ['green-loan', 'What green lenders look for', 'Tunde Bakare-Cole', '10:00', '10:45', 'finance', 'Governance', 'Talk', 'The records, numbers and plans that get a loan approved.'],
  ['waste-value', 'Turning waste into income', 'Halima Sani-Rufai', '10:00', '10:45', 'circular', 'Environmental', 'Talk', 'How one food processor sells what it used to throw away.'],
  ['carbon-count', 'Count your carbon', 'Emeka Oduya', '11:00', '12:00', 'climate', 'Environmental', 'Workshop', 'Work out your first carbon footprint with a simple sheet.'],
  ['deal-room', 'Deal Room', 'Tunde Bakare-Cole', '11:00', '13:00', 'finance', 'Governance', 'Workshop', 'Short one to one meetings between business owners and funders.'],
  ['fair-supply', 'Know your suppliers', 'Folake Ajanaku', '11:00', '12:00', 'circular', 'Social', 'Workshop', 'Map your supply chain and spot unfair or unsafe work.'],
  ['flood-ready', 'Ready for floods and heat', 'Adaeze Nwoko', '12:15', '13:00', 'climate', 'Environmental', 'Talk', 'Simple plans that keep a business open in extreme weather.'],
  ['women-supply', 'Buying from women-led firms', 'Folake Ajanaku', '12:15', '13:00', 'circular', 'Social', 'Panel', 'Buyers and owners on what makes these contracts work.'],
  ['closing', 'Awards and next steps', 'All speakers', '13:45', '14:30', 'plenary', 'Social', 'Panel', 'Awards for small businesses, then one action from each speaker.'],
];
export const SESSIONS: Session[] = rows.map(([id, title, speaker, start, end, track, pillar, format, summary]) => (
  { id, title, speaker, start, end, track, pillar, format, summary }));

export const PILLARS: { id: Pillar; summary: string; areas: string[] }[] = [
  { id: 'Environmental', summary: 'How a business affects nature.',
    areas: ['Clean energy', 'Carbon emissions', 'Water use', 'Waste and recycling', 'Climate risk', 'Sustainable farming'] },
  { id: 'Social', summary: 'How a business treats people.',
    areas: ['Fair work', 'Health and safety', 'Women in business', 'Youth jobs', 'Community impact', 'Customer protection'] },
  { id: 'Governance', summary: 'How a business is run.',
    areas: ['Board oversight', 'Anti-corruption', 'Open reporting', 'Risk management', 'Data privacy', 'Business ethics'] },
];

export const AUDIENCE = [
  'Small business owners', 'Chief executive officers', 'Sustainability leads', 'Investors and lenders', 'Policy makers',
  'Development partners', 'Manufacturers', 'Farmers and processors', 'Researchers',
];

const byId = new Map(SESSIONS.map((session) => [session.id, session]));
export const sessionById = (id: string): Session | undefined => byId.get(id);
export const trackName = (id: TrackId): string => TRACKS.find((track) => track.id === id)?.short ?? 'Main Hall';
