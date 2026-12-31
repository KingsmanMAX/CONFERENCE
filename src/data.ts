// Everything in the sample account. The bank, people, shops, fees and money are invented for this demo.

export type Category = 'Food' | 'Transport' | 'Bills' | 'Fun' | 'Shopping' | 'People' | 'Savings' | 'Income';
export const SPEND: Category[] = ['Food', 'Transport', 'Bills', 'Fun', 'Shopping', 'People'];

export interface Entry { id: string; name: string; category: Category; amount: number; at: string }
export interface Goal { id: string; name: string; target: number; saved: number }
export interface State { balance: number; frozen: boolean; goals: Goal[]; entries: Entry[] }

export const CONTACTS = [
  { id: 'bola', name: 'Bola Adewumi', bank: 'Trustova' },
  { id: 'chidi', name: 'Chidi Nwankwo', bank: 'Trustova' },
  { id: 'halima', name: 'Halima Yaro', bank: 'Another bank' },
  { id: 'seyi', name: 'Seyi Coker', bank: 'Another bank' },
];

export const BILLS = [
  { id: 'airtime', name: 'Airtime' },
  { id: 'power', name: 'Electricity' },
  { id: 'internet', name: 'Internet' },
  { id: 'tv', name: 'TV' },
];

// Name, category, amount and how many days ago.
const history: [string, Category, number, number][] = [
  ['Mama T Kitchen', 'Food', -4200, 0], ['City Ride', 'Transport', -1850, 0], ['Airtime', 'Bills', -2000, 1],
  ['Corner Grocery', 'Food', -13400, 2], ['Bola Adewumi', 'People', -10000, 3], ['Film Night', 'Fun', -5500, 4],
  ['Salary', 'Income', 203000, 5], ['Electricity', 'Bills', -15000, 6], ['Danfo Pass', 'Transport', -6000, 8],
  ['Mama T Kitchen', 'Food', -3800, 9], ['Street Style', 'Shopping', -18500, 12], ['Internet', 'Bills', -12000, 14],
  ['Corner Grocery', 'Food', -11250, 17], ['City Ride', 'Transport', -2400, 19], ['Game Pass', 'Fun', -3600, 22],
  ['Suya Spot', 'Food', -5200, 25], ['Chidi Nwankwo', 'People', -8000, 27],
  ['Corner Grocery', 'Food', -9800, 32], ['Salary', 'Income', 203000, 35], ['Electricity', 'Bills', -12500, 37],
  ['City Ride', 'Transport', -1600, 40], ['Mama T Kitchen', 'Food', -3500, 42], ['Internet', 'Bills', -12000, 44],
  ['Danfo Pass', 'Transport', -6000, 46], ['Book Nook', 'Shopping', -7400, 50], ['Film Night', 'Fun', -5500, 53],
];

export function sample(now = Date.now()): State {
  return {
    balance: 125000,
    frozen: false,
    goals: [
      { id: 'phone', name: 'New phone', target: 350000, saved: 262500 },
      { id: 'laptop', name: 'Laptop', target: 650500, saved: 325000 },
      { id: 'car', name: 'Car', target: 3200000, saved: 1280000 },
      { id: 'shoes', name: 'Running shoes', target: 35500, saved: 17750 },
    ],
    entries: history.map(([name, category, amount, days], i) => (
      { id: `h${i}`, name, category, amount, at: new Date(now - days * 86400000 - 3600000).toISOString() })),
  };
}

export const FEES = [
  { name: 'Monthly fee', cost: 'Free', note: 'No charge for keeping an account.' },
  { name: 'Send to Trustova', cost: 'Free', note: 'Any amount, any time.' },
  { name: 'Send to another bank', cost: 'Free', note: 'In this demo. A real bank may charge.' },
  { name: 'Freeze a card', cost: 'Free', note: 'As often as you like.' },
  { name: 'New card', cost: '₦1,000', note: 'Covers printing and delivery.' },
];

export const TIPS = [
  { name: 'Keep your PIN secret', text: 'No bank needs your PIN, password or one time code. Never share them.' },
  { name: 'Slow down', text: 'Scams rush you. Stop, breathe and check before you pay.' },
  { name: 'Call back', text: 'Hang up and ring the number on your card, not the one that called you.' },
  { name: 'Check the name', text: 'Read the name on the screen before you send. Ask if it looks wrong.' },
];

export const MESSAGES = [
  { from: 'Bank alert', text: 'Your account will close today. Reply with your PIN to keep it open.', scam: true, why: 'It rushes you and asks for your PIN. A bank will never do that.' },
  { from: 'Trustova app', text: 'You sent ₦4,200 to Mama T Kitchen. Not you? Freeze your card in the app.', scam: false, why: 'It tells you what happened and sends you to the app. It asks for nothing secret.' },
  { from: 'Prize team', text: 'You won ₦500,000! Pay a ₦5,000 release fee to claim it.', scam: true, why: 'Real prizes do not ask you to pay first.' },
  { from: 'New number', text: 'Hi, it is me. I lost my phone. Please send ₦20,000 now, I will explain later.', scam: true, why: 'Call the person on their old number first. This trick copies people you know.' },
];

export const naira = (amount: number): string => `${amount < 0 ? '-' : ''}₦${Math.abs(amount).toLocaleString('en-NG')}`;
