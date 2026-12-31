// Every page of the site. The router, the assistant's open_page tool and the build all read this list.

export interface Page { path: string; title: string; description: string }

export const PAGES: Page[] = [
  { path: '/', title: 'Trustova', description: 'A demo bank with pretend money. Its AI assistant asks before anything moves.' },
  { path: '/send', title: 'Send', description: 'Send money to people and pay bills.' },
  { path: '/save', title: 'Save', description: 'Set a goal and see when you will get there.' },
  { path: '/cards', title: 'Cards', description: 'Freeze a lost card in one tap.' },
  { path: '/spending', title: 'Spending', description: 'See where the money goes.' },
  { path: '/fees', title: 'Fees', description: 'Every cost on one page.' },
  { path: '/safety', title: 'Safety', description: 'Practise spotting a scam.' },
  { path: '/demo', title: 'Demo account', description: 'Try a sample account with pretend money.' },
];

export const isPage = (path: string): boolean => PAGES.some((page) => page.path === path);
