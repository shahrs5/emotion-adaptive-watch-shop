// The seven emotions face-api's expression model can recognise, and the
// store experience each one gets. `rationale` is shown to the visitor under
// "Why does the page look like this?" and doubles as the design write-up.

export const MOODS = {
  happy: {
    label: 'Happy',
    emoji: '😊',
    page: 'Celebrate',
    blurb: 'Bright, playful, rewarding',
    rationale:
      'Positive emotions widen attention and make people more open to exploring (Fredrickson’s broaden-and-build theory). The page matches the mood with warm colour, rounded playful type and gentle motion, and leans into discovery, rewards and gifting instead of dense specifications.',
  },
  neutral: {
    label: 'Neutral',
    emoji: '😐',
    page: 'The Boutique',
    blurb: 'Classic, balanced, calm',
    rationale:
      'With no strong emotional signal the store shows its default boutique: a balanced layout, classic serif type and clear routes into the collection. It is the baseline the other six variants are designed against.',
  },
  surprised: {
    label: 'Surprised',
    emoji: '😮',
    page: 'Discover',
    blurb: 'Novel, bold, curious',
    rationale:
      'Surprise comes with a spike of attention and curiosity. The page feeds it with novelty: new arrivals up front, a “Surprise me” reveal and quick facts, in high-contrast colours with motion that rewards a closer look.',
  },
  sad: {
    label: 'Sad',
    emoji: '😔',
    page: 'Take your time',
    blurb: 'Soft, slow, low-pressure',
    rationale:
      'A low mood lowers tolerance for pressure and for too many choices. The page slows down: soft low-saturation colours, a gentle serif, slow fades, only three curated pieces, and no countdowns or sales banners. The copy never names the mood, because pointing it out would feel intrusive.',
  },
  fearful: {
    label: 'Anxious',
    emoji: '😟',
    page: 'Safe hands',
    blurb: 'Reassuring, clear, trustworthy',
    rationale:
      'Anxious shoppers become risk-averse and look for safety cues. The page leads with trust signals (authenticity, warranty, returns, secure payment), explains buying step by step, answers common worries in an FAQ, and keeps the layout predictable and still.',
  },
  angry: {
    label: 'Frustrated',
    emoji: '😠',
    page: 'Straight to it',
    blurb: 'Fast, direct, in control',
    rationale:
      'Frustrated users want speed and control. The page strips out decoration, animation and upsells; puts search and service actions (repair status, returns, a real person) first; states prices and policies plainly; and avoids red or “urgent” cues that could escalate the feeling.',
  },
  disgusted: {
    label: 'Put off',
    emoji: '😖',
    page: 'Fresh start',
    blurb: 'Clean, minimal, your call',
    rationale:
      'Disgust is an aversion response: something did not appeal. The page offers a clean slate with lots of white space, a fresh palette, and a quick “what would you rather see?” picker that filters the collection. It also reassures that every piece is new and sealed.',
  },
};

export const MOOD_ORDER = ['happy', 'neutral', 'surprised', 'sad', 'fearful', 'angry', 'disgusted'];

export const isMood = (m) => Object.prototype.hasOwnProperty.call(MOODS, m);
