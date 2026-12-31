// Every page of the site. The router, the assistant's open_page tool and the build all read this list.

import { SESSIONS, SPEAKERS, TRACKS } from './data.ts';

export interface Page { path: string; title: string; description: string }

export const PAGES: Page[] = [
  { path: '/', title: 'TableMark Conference', description: 'A sample ESG event with an AI assistant that plans your day.' },
  { path: '/about', title: 'About', description: 'What the conference covers and who it is for.' },
  { path: '/tracks', title: 'Tracks', description: 'Climate action, sustainable finance and the circular economy.' },
  ...TRACKS.map((track) => ({ path: `/tracks/${track.id}`, title: track.short, description: track.summary })),
  { path: '/programme', title: 'Programme', description: 'Ten sessions across three tracks. Build your own schedule.' },
  ...SESSIONS.map((session) => ({ path: `/sessions/${session.id}`, title: session.title, description: session.summary })),
  { path: '/speakers', title: 'Speakers', description: 'The people on stage.' },
  ...SPEAKERS.map((speaker) => ({ path: `/speakers/${speaker.id}`, title: speaker.name, description: speaker.role })),
  { path: '/awards', title: 'Awards', description: 'Four awards for small businesses.' },
  { path: '/resources', title: 'Resources', description: 'A quick ESG check and plain words for hard terms.' },
  { path: '/pass', title: 'My pass', description: 'Your pass and your schedule in one place.' },
];

export const isPage = (path: string): boolean => PAGES.some((page) => page.path === path);
