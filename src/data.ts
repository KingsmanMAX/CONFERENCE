// The programme of Fieldwork 2027. The event, its speakers and their talks are invented for this demo.

export type DayId = 'wed' | 'thu';
export type RoomId = 'hall' | 'loom' | 'canal';
export type Topic = 'Research' | 'Accessibility' | 'Data' | 'AI' | 'Systems' | 'Careers';
export type Format = 'Talk' | 'Workshop' | 'Panel';

export interface Session {
  id: string;
  title: string;
  speaker: string;
  role: string;
  day: DayId;
  start: string;
  end: string;
  room: RoomId;
  topic: Topic;
  format: Format;
  level: 'All' | 'Advanced';
  summary: string;
}

export const DAYS: { id: DayId; name: string; date: string; iso: string }[] = [
  { id: 'wed', name: 'Wednesday', date: '12 May', iso: '2027-05-12' },
  { id: 'thu', name: 'Thursday', date: '13 May', iso: '2027-05-13' },
];

export const ROOMS: { id: RoomId; name: string }[] = [
  { id: 'hall', name: 'Main Hall' },
  { id: 'loom', name: 'Loom Room' },
  { id: 'canal', name: 'Canal Room' },
];

export const BREAKS = [
  { name: 'Lunch', start: '12:30', end: '13:30' },
  { name: 'Coffee', start: '15:00', end: '15:30' },
];

type Row = [string, string, string, string, DayId, string, string, RoomId, Topic, Format, Session['level'], string];

const rows: Row[] = [
  ['control-room', 'Night shift in the control room', 'Ines Okafor', 'Design lead, grid operations', 'wed', '09:30', '10:30', 'hall', 'Research', 'Talk', 'All', 'What forty nights beside grid operators taught one team about alarms, boredom and trust.'],
  ['dense-tables', 'Tables people can read', 'Tomasz Wren', 'Product designer', 'wed', '10:45', '11:30', 'hall', 'Data', 'Talk', 'All', 'Spacing, alignment and sorting choices that help people find one row among thousands.'],
  ['screen-reader-lab', 'Screen reader lab', 'Priya Lindqvist', 'Accessibility specialist', 'wed', '10:45', '12:30', 'loom', 'Accessibility', 'Workshop', 'All', 'Use a screen reader on three real interfaces, then fix the worst problem you find.'],
  ['shadowing', 'How to shadow an expert', 'Kofi Marsh', 'Field researcher', 'wed', '10:45', '11:30', 'canal', 'Research', 'Talk', 'All', 'Getting access, staying out of the way and taking notes you can still use a month later.'],
  ['ai-handover', 'When AI hands back control', 'Leila Haddad', 'Interaction designer', 'wed', '11:45', '12:30', 'hall', 'AI', 'Talk', 'All', 'Patterns for the moment an automated tool stops and a person has to take over.'],
  ['token-migration', 'Moving 90 screens to one system', 'Owen Achebe', 'Design systems lead', 'wed', '11:45', '12:30', 'canal', 'Systems', 'Talk', 'Advanced', 'A step by step account of a design token migration, with the parts that went wrong.'],
  ['maps', 'Maps for people in a hurry', 'Sunniva Rao', 'Geospatial designer', 'wed', '13:30', '14:15', 'hall', 'Data', 'Talk', 'All', 'Choosing what to leave off a map when the person reading it is already driving.'],
  ['prompt-ux', 'Beyond the chat box', 'Dario Finch', 'Staff designer', 'wed', '13:30', '15:00', 'loom', 'AI', 'Workshop', 'Advanced', 'Sketch three ways to add AI to a product without adding another chat window.'],
  ['first-lead', 'Your first year as a lead', 'Amara Voss', 'Head of design', 'wed', '13:30', '14:15', 'canal', 'Careers', 'Talk', 'All', 'What changes when your work becomes other people doing good work.'],
  ['colour-safety', 'Colour in safety critical tools', 'Jun Castellan', 'Human factors engineer', 'wed', '14:30', '15:00', 'hall', 'Accessibility', 'Talk', 'All', 'Why red is rarely enough, and how to test a warning before it matters.'],
  ['research-ops', 'Five users a year', 'Marta Quill', 'Research lead', 'wed', '14:30', '15:00', 'canal', 'Research', 'Talk', 'All', 'Working well when your users are few, busy and hard to reach.'],
  ['trust-panel', 'Should experts trust AI?', 'Four guests', 'Medicine, rail, law and energy', 'wed', '15:30', '16:30', 'hall', 'AI', 'Panel', 'All', 'People from four regulated fields disagree about what an AI tool must prove first.'],
  ['portfolio-review', 'Portfolio review', 'Amara Voss', 'Head of design', 'wed', '15:30', '17:00', 'loom', 'Careers', 'Workshop', 'All', 'Bring one case study. Leave with a clearer opening page and an honest edit.'],

  ['ward', 'Designing for the ward round', 'Bea Thornbury', 'Clinical product designer', 'thu', '09:30', '10:30', 'hall', 'Research', 'Talk', 'All', 'How a hospital team cut a nine step form to three without losing a single check.'],
  ['chart-lab', 'Chart repair shop', 'Tomasz Wren', 'Product designer', 'thu', '10:45', '12:30', 'loom', 'Data', 'Workshop', 'All', 'Bring a chart that confuses people. Rebuild it with a small group.'],
  ['keyboard', 'Keyboard first', 'Priya Lindqvist', 'Accessibility specialist', 'thu', '10:45', '11:30', 'hall', 'Accessibility', 'Talk', 'All', 'Shortcuts, focus order and speed for people who never touch the mouse.'],
  ['system-adoption', 'Why teams ignore your system', 'Owen Achebe', 'Design systems lead', 'thu', '10:45', '11:30', 'canal', 'Systems', 'Talk', 'All', 'Interviews with 30 engineers about when they reach for a component and when they do not.'],
  ['explain-model', 'Explaining a model to its users', 'Leila Haddad', 'Interaction designer', 'thu', '11:45', '12:30', 'hall', 'AI', 'Talk', 'Advanced', 'Confidence, sources and doubt, shown in ways people act on correctly.'],
  ['freelance', 'Pricing complex work', 'Rhys Adeyemi', 'Independent designer', 'thu', '11:45', '12:30', 'canal', 'Careers', 'Talk', 'All', 'How to scope a project when nobody knows how big it is yet.'],
  ['offline', 'Built for bad signal', 'Sunniva Rao', 'Geospatial designer', 'thu', '13:30', '14:15', 'hall', 'Systems', 'Talk', 'All', 'Saving, syncing and conflict screens for people working far from a mast.'],
  ['interview-lab', 'Interview practice', 'Kofi Marsh', 'Field researcher', 'thu', '13:30', '15:00', 'loom', 'Research', 'Workshop', 'All', 'Practise asking better questions, in pairs, with feedback after every round.'],
  ['live-data', 'Interfaces that never sit still', 'Jun Castellan', 'Human factors engineer', 'thu', '13:30', '14:15', 'canal', 'Data', 'Talk', 'Advanced', 'Showing live numbers without making people anxious or making them miss a change.'],
  ['plain-words', 'Plain words for hard things', 'Marta Quill', 'Research lead', 'thu', '14:30', '15:00', 'hall', 'Accessibility', 'Talk', 'All', 'Writing labels and errors that stay accurate when you make them shorter.'],
  ['ai-audit', 'Auditing an AI feature', 'Dario Finch', 'Staff designer', 'thu', '14:30', '15:00', 'canal', 'AI', 'Talk', 'Advanced', 'A one page checklist for finding where an AI feature fails quietly.'],
  ['closing', 'What we got wrong', 'Ines Okafor', 'Design lead, grid operations', 'thu', '15:30', '16:30', 'hall', 'Research', 'Panel', 'All', 'Five speakers each share a decision they would take back.'],
];

export const SESSIONS: Session[] = rows.map(
  ([id, title, speaker, role, day, start, end, room, topic, format, level, summary]) =>
    ({ id, title, speaker, role, day, start, end, room, topic, format, level, summary }),
);

export const TOPICS: Topic[] = ['Research', 'Accessibility', 'Data', 'AI', 'Systems', 'Careers'];

const byId = new Map(SESSIONS.map((session) => [session.id, session]));
export const sessionById = (id: string): Session | undefined => byId.get(id);
export const roomName = (id: RoomId): string => ROOMS.find((room) => room.id === id)!.name;
export const dayOf = (id: DayId) => DAYS.find((day) => day.id === id)!;
