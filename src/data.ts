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
  learn: string[];
}

export const EVENT = {
  name: 'TableMark Conference',
  iso: '2027-11-18',
  date: 'Thursday 18 November 2027',
  time: '8:30 AM to 2:30 PM',
  venue: 'Victoria Island, Lagos',
  opens: '2027-11-18T08:30:00+01:00',
};

export type ThemeId = Exclude<TrackId, 'plenary'>;
export const TRACKS: { id: ThemeId; name: string; short: string; summary: string; intro: string; questions: string[] }[] = [
  { id: 'climate', name: 'Climate Action & Net-Zero Strategies', short: 'Climate Action',
    summary: 'Cutting emissions, planning for a changing climate and making commitments a business can keep.',
    intro: 'Energy is often the first place a small business can save money and cut emissions at the same time. This track starts with the bill and ends with a plan for bad weather.',
    questions: ['Where does our energy go?', 'What is our carbon footprint?', 'Could we open the day after a flood?'] },
  { id: 'finance', name: 'Sustainable Finance & Impact Investing', short: 'Sustainable Finance',
    summary: 'Finding credit, grants and investors for growth that is good for people and the planet.',
    intro: 'Lenders and investors ask more questions about ESG each year. This track shows what they look for, then puts you in a room with them.',
    questions: ['What records will a lender ask for?', 'Is a loan, a grant or an investor right for us?', 'How do we show our impact?'] },
  { id: 'circular', name: 'Circular Economy & Sustainable Supply Chains', short: 'Circular Economy',
    summary: 'Wasting less, using resources well and buying from suppliers who treat people fairly.',
    intro: 'What you throw away and who you buy from say a lot about your business. This track follows materials in both directions, back to the source and on to a second life.',
    questions: ['What do we throw away that has value?', 'Who made what we buy?', 'Which supplier would we miss most?'] },
];

export const SPEAKERS = [
  { id: 'adaeze-nwoko', name: 'Adaeze Nwoko', role: 'Climate policy adviser',
    quote: 'Start small, write it down and do it again next month.',
    bio: 'Adaeze helps small businesses turn climate rules into plans they can follow. She opens the day and returns to talk about floods and heat.' },
  { id: 'tunde-bakare-cole', name: 'Tunde Bakare-Cole', role: 'Impact investor',
    quote: 'Good records beat a good pitch.',
    bio: 'Tunde backs small companies that solve social and environmental problems. He explains how funders think, then hosts the Deal Room.' },
  { id: 'halima-sani-rufai', name: 'Halima Sani-Rufai', role: 'Factory owner',
    quote: 'Our waste pile was a second product line.',
    bio: 'Halima runs a food processing factory. She shares how her team found buyers for what they used to pay to remove.' },
  { id: 'emeka-oduya', name: 'Emeka Oduya', role: 'Solar engineer',
    quote: 'The cheapest unit of power is the one you never use.',
    bio: 'Emeka designs solar systems for workshops and factories. He leads two practical sessions on energy and carbon.' },
  { id: 'folake-ajanaku', name: 'Folake Ajanaku', role: 'Supply chain lead',
    quote: 'Visit your suppliers. It changes what you ask for.',
    bio: 'Folake builds fair buying programmes. She runs the supplier workshop and chairs the panel on women-led firms.' },
];

export const BREAKS = [
  { name: 'Registration', start: '08:30', end: '09:00' },
  { name: 'Lunch', start: '13:00', end: '13:45' },
];

type Row = [string, string, string, string, string, TrackId, Pillar, Format, string, string[]];
const rows: Row[] = [
  ['opening', 'Green, resilient and profitable', 'Adaeze Nwoko', '09:00', '09:45', 'plenary', 'Governance', 'Talk', 'Why small businesses gain the most when they start early on ESG.', ['What ESG means for a small business', 'Three quick wins to start with', 'How to use the rest of the day']],
  ['energy-bill', 'Cut your energy bill first', 'Emeka Oduya', '10:00', '10:45', 'climate', 'Environmental', 'Talk', 'Five checks that lower costs and emissions in a small factory.', ['How to read your energy bill', 'Which machines cost you most', 'When solar starts to pay']],
  ['green-loan', 'What green lenders look for', 'Tunde Bakare-Cole', '10:00', '10:45', 'finance', 'Governance', 'Talk', 'The records, numbers and plans that get a loan approved.', ['The records lenders ask for', 'Common reasons for a no', 'How to describe your impact']],
  ['waste-value', 'Turning waste into income', 'Halima Sani-Rufai', '10:00', '10:45', 'circular', 'Environmental', 'Talk', 'How one food processor sells what it used to throw away.', ['How to sort waste by value', 'Where to find buyers', 'What to check before you sell']],
  ['carbon-count', 'Count your carbon', 'Emeka Oduya', '11:00', '12:00', 'climate', 'Environmental', 'Workshop', 'Work out your first carbon footprint with a simple sheet.', ['Where emissions come from', 'How to fill in a simple sheet', 'One target you can meet']],
  ['deal-room', 'Deal Room', 'Tunde Bakare-Cole', '11:00', '13:00', 'finance', 'Governance', 'Workshop', 'Short one to one meetings between business owners and funders.', ['How to pitch in five minutes', 'What each funder looks for', 'How to follow up']],
  ['fair-supply', 'Know your suppliers', 'Folake Ajanaku', '11:00', '12:00', 'circular', 'Social', 'Workshop', 'Map your supply chain and spot unfair or unsafe work.', ['How to map your suppliers', 'Warning signs to look for', 'What to do when you find one']],
  ['flood-ready', 'Ready for floods and heat', 'Adaeze Nwoko', '12:15', '13:00', 'climate', 'Environmental', 'Talk', 'Simple plans that keep a business open in extreme weather.', ['Which risks matter to you', 'A one page plan', 'Who does what on the day']],
  ['women-supply', 'Buying from women-led firms', 'Folake Ajanaku', '12:15', '13:00', 'circular', 'Social', 'Panel', 'Buyers and owners on what makes these contracts work.', ['Where to find women-led firms', 'Contract terms that help', 'How to pay on time']],
  ['closing', 'Awards and next steps', 'All speakers', '13:45', '14:30', 'plenary', 'Social', 'Panel', 'Awards for small businesses, then one action from each speaker.', ['Who won and why', 'One action from each speaker', 'How to keep in touch']],
];
export const SESSIONS: Session[] = rows.map(([id, title, speaker, start, end, track, pillar, format, summary, learn]) => (
  { id, title, speaker, start, end, track, pillar, format, summary, learn }));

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

export const speakerById = (id: string) => SPEAKERS.find((speaker) => speaker.id === id);
export const speakerNamed = (name: string) => SPEAKERS.find((speaker) => speaker.name === name);

export const AWARDS = [
  { name: 'Clean Energy', pillar: 'Environmental', summary: 'For a business that cut its energy use or moved to cleaner power.' },
  { name: 'Second Life', pillar: 'Environmental', summary: 'For turning waste into something people want to buy.' },
  { name: 'Fair Work', pillar: 'Social', summary: 'For making jobs safer, fairer or better paid.' },
  { name: 'Open Books', pillar: 'Governance', summary: 'For clear, honest records that anyone can follow.' },
] satisfies { name: string; pillar: Pillar; summary: string }[];

export const AWARD_STEPS = [
  { name: 'Tell the story', text: 'Say what you changed and why, in 200 words.' },
  { name: 'Show the proof', text: 'Add one number or record that backs it up.' },
  { name: 'Meet the judges', text: 'Finalists answer three questions at the event.' },
];

export const GLOSSARY = [
  { term: 'ESG', meaning: 'Environmental, social and governance. A way to look at how a business affects nature, treats people and is run.' },
  { term: 'Net-zero', meaning: 'Adding no more greenhouse gas to the air than you take out.' },
  { term: 'Carbon footprint', meaning: 'The total greenhouse gas a business, product or person causes.' },
  { term: 'Circular economy', meaning: 'Keeping materials in use for as long as possible through repair, reuse and recycling.' },
  { term: 'Impact investing', meaning: 'Investing to make money and to do measurable good.' },
  { term: 'Supply chain', meaning: 'Everyone involved in making and moving what you buy or sell.' },
  { term: 'Greenwashing', meaning: 'Claiming to be greener than you are.' },
  { term: 'Materiality', meaning: 'Working out which ESG issues matter most to your business and the people it affects.' },
];

export const CHECK: { pillar: Pillar; question: string }[] = [
  { pillar: 'Environmental', question: 'Do you track how much energy you use each month?' },
  { pillar: 'Environmental', question: 'Do you know what happens to your waste?' },
  { pillar: 'Social', question: 'Does every worker have a written contract?' },
  { pillar: 'Social', question: 'Do you record accidents and near misses?' },
  { pillar: 'Governance', question: 'Do you keep business and personal money apart?' },
  { pillar: 'Governance', question: 'Do you have a written rule against bribes?' },
];
