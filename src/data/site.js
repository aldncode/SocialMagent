/*
 * Editable content for the whole site.
 * Change scenarios, numbers, service copy and the form endpoint here.
 * See README.md for a walkthrough.
 */

export const site = {
  name: 'Social Magent',
  shortName: 'Magent',
  domain: 'socialmagent.online',
  url: 'https://socialmagent.online',
  description:
    'Magent handles the work that slips through: enquiries, follow-ups, workflow automation, IT and security. Book a free 30-minute audit.',
  ogImage: '/og-image.png',
  // Leave empty to run the form in demo mode (confirmation only, no network call).
  // Set to an endpoint that accepts a JSON POST, e.g. a Worker or form service.
  formEndpoint: '',
};

/* Business types used on Home and in the booking form.
 * `offLine` customises the Home scenario. Entries in `enquiries` are the
 * WhatsApp-style messages, with the instant reply shown when Magent is ON.
 * `value` is illustrative — label it as such wherever it is shown. */
export const businessTypes = [
  {
    id: 'clinic',
    label: 'Clinic',
    offLine: 'The front desk went home at 6. The phone did not.',
    onLine: 'The front desk went home at 6. Every enquiry still got an answer.',
    enquiries: [
      { q: 'Is the 6 PM slot free tomorrow?', a: 'Yes, 6 PM is open. Want me to hold it?' },
      { q: 'What does a consultation cost?', a: '₹800. I can send the full breakdown now.' },
      { q: 'Can I book for Saturday morning?', a: 'Saturday 10 AM is free. Book it?' },
    ],
    missed: 3,
    value: 2400,
    booked: 3,
  },
  {
    id: 'salon',
    label: 'Salon',
    offLine: 'The last client left at 7. Three people tried to book after that.',
    onLine: 'The last client left at 7. Three more bookings came in after that.',
    enquiries: [
      { q: 'Do you have a 6 PM slot tomorrow?', a: '6 PM is open. Shall I book you in?' },
      { q: 'What is a haircut and blowdry?', a: '₹1,200. Want me to reserve a slot?' },
      { q: 'Can I get a Friday evening appointment?', a: 'Friday 6:30 PM is free. Hold it?' },
    ],
    missed: 3,
    value: 3600,
    booked: 3,
  },
  {
    id: 'coaching',
    label: 'Coaching class',
    offLine: 'Parents message after dinner. Nobody answers till morning.',
    onLine: 'Parents message after dinner. Each one gets a reply and a seat.',
    enquiries: [
      { q: 'Is there a batch for Class 9?', a: 'Yes, it starts Monday. Want a seat?' },
      { q: 'What are the monthly fees?', a: '₹3,000 a month. I can share the schedule.' },
      { q: 'Can we get a demo class?', a: 'Saturday 5 PM demo. Shall I add you?' },
    ],
    missed: 3,
    value: 9000,
    booked: 3,
  },
  {
    id: 'realestate',
    label: 'Real estate',
    offLine: 'A buyer asked about a 2BHK at 9 PM. The site visit went to someone else.',
    onLine: 'A buyer asked about a 2BHK at 9 PM. The site visit was fixed before bed.',
    enquiries: [
      { q: 'Is the 2BHK on the second floor still free?', a: 'Yes. Want me to fix a site visit?' },
      { q: 'What is the price and possession date?', a: '₹62 lakh, possession in March. Send details?' },
      { q: 'Can I see it this weekend?', a: 'Sunday 11 AM works. Book it?' },
    ],
    missed: 3,
    value: 62000,
    booked: 3,
  },
  {
    id: 'shop',
    label: 'Shop',
    offLine: 'People asked about stock after closing. The answers came too late.',
    onLine: 'People asked about stock after closing. Two orders were held for them.',
    enquiries: [
      { q: 'Do you have this in size M?', a: 'Yes, size M is in stock. Reserve one?' },
      { q: 'Is delivery available today?', a: 'Yes. Order in the next hour and it goes out today.' },
      { q: 'What is the price after discount?', a: '₹1,499 after the current offer. Reserve it?' },
    ],
    missed: 3,
    value: 4500,
    booked: 3,
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    offLine: 'Dinner service ended. The table requests kept coming.',
    onLine: 'Dinner service ended. Every table request got a table.',
    enquiries: [
      { q: 'Table for 4 at 8 PM tomorrow?', a: '8 PM for 4 is available. Book it?' },
      { q: 'Do you take party bookings?', a: 'Yes, up to 30. Want me to check a date?' },
      { q: 'Is there a veg thali on Sunday?', a: 'Yes, the Sunday special. Reserve a table?' },
    ],
    missed: 3,
    value: 6000,
    booked: 3,
  },
  {
    id: 'other',
    label: 'Other',
    offLine: 'The working day ended. The messages did not.',
    onLine: 'The working day ended. The answers did not.',
    enquiries: [
      { q: 'Are you available tomorrow?', a: 'Yes. What time works for you?' },
      { q: 'What do you charge?', a: 'Happy to share a quote. What do you need?' },
      { q: 'Can we talk this week?', a: 'Thursday 4 PM is open. Book it?' },
    ],
    missed: 3,
    value: 5000,
    booked: 3,
  },
];

/* One short outcome line per service, shown below the Home experience. */
export const outcomes = [
  'Enquiries get a reply and a slot. Even at 9:47 PM.',
  'The copy-paste work does itself.',
  'Systems stay up. Or get fixed before anyone notices.',
  'Strange logins get blocked, not studied.',
];

/* Services page: each block has its own before/after mini toggle. */
export const services = [
  {
    id: 'leads',
    number: '01',
    title: 'Lead generation and appointment scheduling',
    problem:
      'Enquiries land after hours and sit in an inbox till morning. By then the customer has called someone else.',
    solution:
      'We reply straight away, answer the basic questions and put a real slot on the calendar. You wake up to booked appointments.',
    offLabel: 'Without Magent',
    offText: '9:12 PM — “Is 6 PM free tomorrow?” sits unread.',
    onLabel: 'With Magent',
    onText: '9:12 PM — Replied in seconds. 6 PM tomorrow booked.',
  },
  {
    id: 'automation',
    number: '02',
    title: 'AI and workflow automation',
    problem:
      'Someone retypes the same data into three tools every day. It is slow, and it is how mistakes get in.',
    solution:
      'We connect the steps so the work moves on its own. Invoices, reports and follow-ups get built without the copy-paste.',
    offLabel: 'Without Magent',
    offText: 'Invoice 214 — copy from email, paste in sheet, paste in accounts.',
    onLabel: 'With Magent',
    onText: 'Invoice 214 — created, checked and sent. No copy-paste.',
  },
  {
    id: 'it',
    number: '03',
    title: 'Managed IT',
    problem:
      'The system goes down, nobody is sure who is on call, and the fix waits for an email reply.',
    solution:
      'We watch it, pick it up and fix it — usually before your team notices there was a problem at all.',
    offLabel: 'Without Magent',
    offText: '2:04 AM — “System down” alert. Nobody on call.',
    onLabel: 'With Magent',
    onText: '2:06 AM — Restarted, verified, back up. Logged.',
  },
  {
    id: 'security',
    number: '04',
    title: 'Cloud and cybersecurity',
    problem:
      'A login you do not recognise happens at 2 AM. There is nobody watching who can stop it.',
    solution:
      'We flag it, block it and tell you what happened. Your customer data stays yours.',
    offLabel: 'Without Magent',
    offText: '2:31 AM — Login from an unknown device. No action taken.',
    onLabel: 'With Magent',
    onText: '2:31 AM — Login blocked. You had a note by morning.',
  },
];

export const steps = [
  { title: 'Audit', text: 'We look at where the work piles up.' },
  { title: 'Build', text: 'We set up the pieces that need fixing.' },
  { title: 'Run', text: 'We keep it going and check in.' },
];

export const problemChips = [
  'Missed enquiries',
  'No-shows',
  'Manual reports',
  'Slow IT support',
  'Security worries',
  'Other',
];
