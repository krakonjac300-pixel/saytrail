import { localScenes } from './slovenian.js'
// Each scene points to four stable phrase IDs. The situation gives a reason to use the phrase.
const situations = [
  [
    0,
    'Meeting a neighbor',
    [
      'Greet someone who just moved in.',
      'It’s 8 a.m. Greet them with the time of day.',
      'They helped you carry a bag. Show appreciation.',
      'You’re leaving. Say farewell.',
    ],
  ],
  [
    4,
    'At a counter',
    [
      'You are thirsty and want a plain drink from the tap.',
      'Name the hot drink made from roasted beans.',
      'You need something to make a sandwich.',
      'What would you add to make your coffee creamy?',
    ],
  ],
  [
    12,
    'Around town',
    [
      'Where would you wait for a train?',
      'You need a room for tonight. Name the place.',
      'Which word belongs before a road name on a map?',
      'Your flight leaves soon. Tell the driver where to go.',
    ],
  ],
  [
    24,
    'Meeting someone',
    [
      'Introduce yourself as Alex.',
      'Find out what to call the other person.',
      'Tell them you’re happy to meet them.',
      'Ask about their hometown or country.',
    ],
  ],
  [
    28,
    'A lunch stop',
    [
      'You and a friend need seats. Ask the host.',
      'Order a hot drink made with espresso beans.',
      'You’ve finished eating. Ask the server for the total.',
      'You have no cash. Check if your bank card will work.',
    ],
  ],
  [
    32,
    'Lost in conversation',
    [
      'Tell your guide you didn’t understand.',
      'Ask your guide to say it again.',
      'The guide is talking too fast. Ask them to change pace.',
      'You need assistance. Ask for it.',
    ],
  ],
  [
    36,
    'Giving directions',
    [
      'Ask where to catch the train.',
      'Direct someone to turn the opposite of right.',
      'Now direct them to turn the opposite of left.',
      'Tell them to continue without turning.',
    ],
  ],
  [
    40,
    'Making plans',
    [
      'Check whether your friend is busy the next day.',
      'You agreed to meet. Ask when.',
      'Suggest meeting at 6.',
      'End the conversation by confirming you’ll meet tomorrow.',
    ],
  ],
  [
    44,
    'At a market',
    [
      'There is no price tag. Ask for the price.',
      'Tell the seller it’s beyond your budget.',
      'Ask if there is another one available.',
      'You’ve decided. Tell the seller you want to buy it.',
    ],
  ],
  [
    48,
    'Checking in',
    [
      'Tell reception that you booked ahead.',
      'Check whether the morning meal is part of the price.',
      'You’re on the sixth floor. Ask how to avoid the stairs.',
      'Ask for what opens the door.',
    ],
  ],
  [
    52,
    'Catching a train',
    [
      'Buy one ticket to Madrid.',
      'Ask about the departure time.',
      'Find out where to board.',
      'Check whether anyone is sitting here.',
    ],
  ],
  [
    56,
    'What do you need?',
    [
      'You haven’t eaten all day. Say how you feel.',
      'After a long walk, you need a drink. Say how you feel.',
      'You forgot your coat. Say how you feel.',
      'You’re sick. Ask for a medical professional.',
    ],
  ],
  [
    60,
    'Small talk',
    [
      'Ask how your friend is doing.',
      'Answer that you’re doing well and thank them.',
      'Comment on the high temperature today.',
      'Say you enjoy the place you’re visiting.',
    ],
  ],
  [
    64,
    'Keeping in touch',
    [
      'Ask for a phone number.',
      'Ask them to put it on paper.',
      'Promise a phone call after this.',
      'Ask them to text you.',
    ],
  ],
  [
    68,
    'Saying goodbye',
    [
      'Tell your host that you need to leave.',
      'Express thanks for the whole visit.',
      'Wish someone well on their journey.',
      'Say you hope to meet again soon.',
    ],
  ],
]
export function scenes(course) {
  if (course.id === 'en' || (course.coreLength < 6 && !course.starter)) return []
  if (course.id === 'sl')
    return [
      ...situations.map((row) =>
        row[0] === 52 ? [52, row[1], ['Buy one ticket to Ljubljana.', ...row[2].slice(1)]] : row,
      ),
      ...localScenes,
    ]
  return situations.filter(([start]) => start + 4 <= course.coreLength * 4)
}
export function calendar(prefs, now) {
  const weekdays = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']
  const date = new Date(now)
  const [h, m] = prefs.time.split(':').map(Number)
  date.setHours(h, m, 0, 0)
  while (!prefs.days.includes(date.getDay()) || date <= now) date.setDate(date.getDate() + 1)
  const pad = (n) => String(n).padStart(2, '0')
  const local =
    date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) + 'T' + pad(h) + pad(m) + '00'
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Saytrail//Practice//EN',
    'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@saytrail.local',
    'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART:' + local,
    'DURATION:PT5M',
    'RRULE:FREQ=WEEKLY;BYDAY=' + prefs.days.map((n) => weekdays[n]).join(','),
    'SUMMARY:Practice with Pip',
    'DESCRIPTION:Open Saytrail for a short lesson.',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Practice your phrases',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
