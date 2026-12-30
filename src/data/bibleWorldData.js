export const YOUTUBE_CHANNEL_URL =
  'https://youtube.com/@biblelearnerskidstv?si=V34A7Pf61g8lNZcy';
export const YOUTUBE_VIDEOS_URL = 'https://www.youtube.com/@BibleLearnersKidstv/videos';
export const YOUTUBE_SHORTS_URL = 'https://www.youtube.com/@BibleLearnersKidstv/shorts';
export const YOUTUBE_SUBSCRIBE_URL =
  'https://www.youtube.com/@BibleLearnersKidstv?sub_confirmation=1';

export const TV_SCREEN_SLIDES = [
  { title: 'Bible Learners', subtitle: 'KIDS TV ★', pill: '5 Episodes Ready to Watch!' },
  { title: 'Noah, Abraham,', subtitle: 'SAMUEL & JONAH 🌈', pill: 'Full Obedience Story' },
  { title: 'Chloe, Where Is', subtitle: 'BABY JESUS? 🎄', pill: 'Christmas Short Story' },
  { title: 'Jesus, Teach Me', subtitle: 'HOW TO PRAY! 🙏', pill: 'Tap TV to Watch Now' },
  { title: 'Chloe, Mommy Is', subtitle: 'CALLING YOU! 💛', pill: 'Learning Obedience' },
];

function youtubeSearchUrl(query) {
  return `https://www.youtube.com/@BibleLearnersKidstv/search?query=${encodeURIComponent(query)}`;
}

export const LANDMARKS = [
  {
    id: 'ark',
    label: "Noah's Ark",
    shortLabel: 'Ark',
    emoji: '🌈',
    badge: 'Bible Story',
    color: '#2596be',
    accent: '#f59e0b',
    description:
      'Discover how Noah obeyed God, built the big wooden ark, cared for the animals, and saw the very first rainbow promise in the sky!',
    cameraPos: [-13.2, 6.2, 11.4],
    cameraTarget: [-5.8, 1.5, 2.2],
    anchor: [-5.8, 4.9, 2.2],
    verse: {
      text: 'I have set my rainbow in the clouds, and it will be the sign of the covenant between me and the earth.',
      ref: 'Genesis 9:13',
    },
    lesson: 'Obedience & Trust — Even when something seems hard, God keeps every promise He makes.',
    featuredVideoId: '_rPqFhxYe68',
    quiz: {
      question: 'What did God place in the sky as a sign of His promise to Noah?',
      options: [
        'A glowing rainbow',
        'A floating castle',
        'A golden crown',
      ],
      correctIndex: 0,
      encouragement: 'Hooray! God placed a bright rainbow as His promise of love and faithfulness.',
    },
    youtubeQuery: youtubeSearchUrl('Noah obedience'),
  },
  {
    id: 'bible',
    label: 'Story Bible',
    shortLabel: 'Verses',
    emoji: '📖',
    badge: 'Memory Verses',
    color: '#e17a2f',
    accent: '#fbbf24',
    description:
      'Flip through the glowing Golden Story Bible with Chloe! Tap to reveal kid-friendly memory verses about kindness, gratitude, courage, and love.',
    cameraPos: [0.4, 5.4, 9.6],
    cameraTarget: [0.0, 2.1, -0.4],
    anchor: [0.0, 5.2, -0.4],
    verse: {
      text: 'Your word is a lamp for my feet, a light on my path.',
      ref: 'Psalm 119:105',
    },
    lesson: "God's Word lights up our day and helps us choose love, kindness, and wisdom.",
    featuredVideoId: 'gVqF91CE86M',
    youtubeQuery: YOUTUBE_VIDEOS_URL,
  },
  {
    id: 'tree',
    label: 'Virtue Tree',
    shortLabel: 'Virtues',
    emoji: '🏮',
    badge: 'Daily Values',
    color: '#2e9e62',
    accent: '#34d399',
    description:
      'Every glowing lantern on the Prayer & Virtue Tree celebrates a Christian value. Tap a lantern to light it up on the island and read a little prayer!',
    cameraPos: [10.8, 6.4, 8.8],
    cameraTarget: [4.8, 2.8, -2.5],
    anchor: [4.8, 6.8, -2.5],
    verse: {
      text: 'But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness.',
      ref: 'Galatians 5:22',
    },
    lesson: 'When we practice kindness, gratitude, and prayer, we shine bright like lanterns!',
    featuredVideoId: '94e9aKoW8sc',
    youtubeQuery: youtubeSearchUrl('prayer thank God'),
  },
  {
    id: 'harp',
    label: 'Worship Hill',
    shortLabel: 'Worship',
    emoji: '🎵',
    badge: 'Songs & Harp',
    color: '#8a56d8',
    accent: '#c084fc',
    description:
      'Sit with the fluffy sheep on Shepherd Hill! Pluck the golden harp strings to play joyful praise melodies and learn about courage.',
    cameraPos: [-11.2, 5.6, -7.8],
    cameraTarget: [-4.2, 2.0, -4.4],
    anchor: [-4.2, 5.2, -4.4],
    verse: {
      text: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you.',
      ref: 'Joshua 1:9',
    },
    lesson: 'Music and praise turn fear into bravery because God is always right beside us.',
    featuredVideoId: 'ecX6-lwvLtA',
    youtubeQuery: youtubeSearchUrl('I Can Talk to God song'),
  },
  {
    id: 'tv',
    label: 'Kids TV Stage',
    shortLabel: 'Watch TV',
    emoji: '📺',
    badge: 'Episodes',
    color: '#e04f6e',
    accent: '#fb7185',
    description:
      'Pull up a cozy wooden stump seat! Explore Bible Learners Kids TV animated stories, songs, and character adventures with Chloe.',
    cameraPos: [8.8, 4.8, 12.6],
    cameraTarget: [4.6, 1.8, 4.2],
    anchor: [4.6, 4.7, 4.2],
    verse: {
      text: 'Let the little children come to me, and do not hinder them, for the kingdom of heaven belongs to such as these.',
      ref: 'Matthew 19:14',
    },
    lesson: 'Learning Bible stories through fun animations helps kids remember God’s love forever.',
    youtubeQuery: YOUTUBE_CHANNEL_URL,
  },
  {
    id: 'nativity',
    label: 'Nativity Hill',
    shortLabel: 'Nativity',
    emoji: '⭐',
    badge: 'Christmas & Game',
    color: '#d97706',
    accent: '#fde047',
    description:
      'Visit the cozy floating hill of Bethlehem! See the glowing Star shining right above Baby Jesus in the wooden manger, then play the Follow-the-Star Gift Game!',
    cameraPos: [20.5, 6.2, 8.2],
    cameraTarget: [17.4, 1.9, -2.5],
    anchor: [17.4, 6.4, -2.5],
    verse: {
      text: 'Today in the town of David a Savior has been born to you; he is the Messiah, the Lord.',
      ref: 'Luke 2:11',
    },
    lesson: 'Jesus is God’s greatest gift of love, joy, and peace for the whole world!',
    featuredVideoId: 'gVqF91CE86M',
    youtubeQuery: 'https://youtube.com/shorts/gVqF91CE86M?si=aC-A8FhQEt2J-0mq',
  },
  {
    id: 'jonah',
    label: "Jonah's Cove",
    shortLabel: 'Jonah',
    emoji: '🐋',
    badge: 'Ocean & Game',
    color: '#0284c7',
    accent: '#38bdf8',
    description:
      'Sail across to the splashy floating ocean island! Meet the friendly smiling Big Fish spouting water into the sky, and guide Jonah safely to Nineveh!',
    cameraPos: [-21.8, 5.8, 7.6],
    cameraTarget: [-17.2, 1.6, -3.2],
    anchor: [-17.2, 5.6, -3.2],
    verse: {
      text: 'In my distress I called to the Lord, and he answered me.',
      ref: 'Jonah 2:2',
    },
    lesson: 'God always gives us second chances when we listen, pray, and choose to obey!',
    featuredVideoId: '_rPqFhxYe68',
    youtubeQuery: 'https://youtu.be/_rPqFhxYe68?si=fyZ-SLZSmKUUVkCI',
  },
];

export const OVERVIEW_CAMERA = {
  position: [0.5, 13.8, 32.8],
  target: [0, 1.3, -1.2],
};

export const MEMORY_VERSES = [
  {
    topic: 'Kindness',
    emoji: '💛',
    color: '#f59e0b',
    text: 'Be kind and compassionate to one another, forgiving each other.',
    ref: 'Ephesians 4:32',
    tip: 'Try saying one encouraging thing to someone in your family today!',
  },
  {
    topic: 'Gratitude',
    emoji: '🌻',
    color: '#ea580c',
    text: 'Give thanks to the Lord, for he is good; his love endures forever.',
    ref: 'Psalm 107:1',
    tip: 'Can you name 3 happy things you are thankful for right now?',
  },
  {
    topic: 'Courage',
    emoji: '🦁',
    color: '#8b5cf6',
    text: 'When I am afraid, I put my trust in you.',
    ref: 'Psalm 56:3',
    tip: 'Whenever something feels scary, take a deep breath and remember God is with you.',
  },
  {
    topic: 'Obedience',
    emoji: '🌿',
    color: '#10b981',
    text: 'Children, obey your parents in everything, for this pleases the Lord.',
    ref: 'Colossians 3:20',
    tip: 'Listening right away with a cheerful heart brings joy to everyone at home!',
  },
  {
    topic: 'Prayer',
    emoji: '🙏',
    color: '#0ea5e9',
    text: 'Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God.',
    ref: 'Philippians 4:6',
    tip: 'You can talk to God anytime — just like talking to your very best friend.',
  },
];

export const VIRTUE_LANTERNS = [
  {
    id: 'kindness',
    name: 'Kindness',
    color: '#fbbf24',
    emoji: '✨',
    prayer: 'Dear God, help my hands be gentle, my words be sweet, and my heart be quick to help others today. Amen.',
    challenge: 'Share a smile, a toy, or a helping hand with someone today.',
  },
  {
    id: 'gratitude',
    name: 'Gratitude',
    color: '#fb7185',
    emoji: '💖',
    prayer: 'Thank You, God, for my family, my food, the sunny sky, and all the fun things I get to enjoy. Amen.',
    challenge: 'Say "thank you" three extra times today with a big smile.',
  },
  {
    id: 'obedience',
    name: 'Obedience',
    color: '#34d399',
    emoji: '🌱',
    prayer: 'Lord, give me ears that listen well and a happy heart that loves to obey. Amen.',
    challenge: 'Tidy up your favorite space the very first time you are asked.',
  },
  {
    id: 'courage',
    name: 'Courage',
    color: '#c084fc',
    emoji: '🦋',
    prayer: 'Father, thank You for staying close to me so I can be brave even when something is new. Amen.',
    challenge: 'Try something new today knowing God is right beside you.',
  },
  {
    id: 'prayer',
    name: 'Prayer',
    color: '#38bdf8',
    emoji: '🕊️',
    prayer: 'Jesus, thank You for always hearing me. Please bless my family, friends, and everyone around the world. Amen.',
    challenge: 'Say a short morning or bedtime prayer for someone you love.',
  },
];

export const HARP_NOTES = [
  { note: 'C', label: 'Do', freq: 261.63, color: '#fb7185', verseWord: 'Praise' },
  { note: 'D', label: 'Re', freq: 293.66, color: '#fb923c', verseWord: 'the' },
  { note: 'E', label: 'Mi', freq: 329.63, color: '#fbbf24', verseWord: 'Lord' },
  { note: 'G', label: 'Sol', freq: 392.0, color: '#34d399', verseWord: 'with' },
  { note: 'A', label: 'La', freq: 440.0, color: '#38bdf8', verseWord: 'joyful' },
  { note: 'C2', label: 'Do+', freq: 523.25, color: '#c084fc', verseWord: 'songs!' },
];

export const TV_EPISODES = [
  {
    id: 'obedience-heroes',
    title: 'Bible Stories About Obedience for Kids | Noah, Abraham, Samuel & Jonah',
    tag: 'Full Episode',
    color: '#2596be',
    emoji: '🌈',
    summary:
      'Watch how Noah, Abraham, Samuel, and Jonah trusted and obeyed God even when it seemed hard!',
    videoId: '_rPqFhxYe68',
    isShort: false,
    url: 'https://youtu.be/_rPqFhxYe68?si=fyZ-SLZSmKUUVkCI',
  },
  {
    id: 'baby-jesus',
    title: 'Chloe, Where Is Baby Jesus? | The True Meaning of Christmas',
    tag: 'Short Story',
    color: '#e04f6e',
    emoji: '🎄',
    summary:
      'Join Chloe as she discovers the true meaning and joy of Christmas — celebrating Baby Jesus!',
    videoId: 'gVqF91CE86M',
    isShort: true,
    url: 'https://youtube.com/shorts/gVqF91CE86M?si=aC-A8FhQEt2J-0mq',
  },
  {
    id: 'teach-me-pray',
    title: 'Jesus, Teach Me How to Pray!',
    tag: 'Short Story',
    color: '#0ea5e9',
    emoji: '🙏',
    summary:
      'A sweet animated Bible lesson showing kids how to talk to Jesus anytime in prayer.',
    videoId: '94e9aKoW8sc',
    isShort: true,
    url: 'https://youtube.com/shorts/94e9aKoW8sc?si=JMQsEOOxInQLvG13',
  },
  {
    id: 'chloe-mommy-calling',
    title: 'Chloe, Mommy Is Calling You! | A Bible Story About Obedience',
    tag: 'Short Story',
    color: '#10b981',
    emoji: '💛',
    summary:
      'A fun, relatable family story with Chloe about listening right away with a cheerful heart.',
    videoId: 'aoeC6ppvXOI',
    isShort: true,
    url: 'https://youtube.com/shorts/aoeC6ppvXOI?si=C_jYnF-M4gXs1PnZ',
  },
  {
    id: 'obedience-with-jesus',
    title: 'Learning Obedience With Jesus',
    tag: 'Short Story',
    color: '#8b5cf6',
    emoji: '✨',
    summary:
      'A bright bite-sized video helping young hearts understand what loving obedience looks like.',
    videoId: 'ecX6-lwvLtA',
    isShort: true,
    url: 'https://youtube.com/shorts/ecX6-lwvLtA?si=pAm0mISI1HoGqzp6',
  },
];

export const SKY_MODES = [
  { id: 'day', label: 'Day', emoji: '☀️' },
  { id: 'sunset', label: 'Golden', emoji: '🌅' },
  { id: 'night', label: 'Bedtime', emoji: '🌙' },
];

export const STAR_BADGES = [
  { id: 'visit_ark', title: 'Ark Explorer', emoji: '🌈', hint: "Visit Noah's Ark" },
  { id: 'quiz_ark', title: 'Rainbow Quiz Star', emoji: '🏆', hint: "Pass Noah's Ark quiz" },
  { id: 'visit_bible', title: 'Word Seeker', emoji: '📖', hint: 'Open the Story Bible' },
  { id: 'read_verse', title: 'Verse Keeper', emoji: '💛', hint: 'Tap "I Read It!" on a verse' },
  { id: 'visit_tree', title: 'Lantern Friend', emoji: '🏮', hint: 'Visit the Virtue Tree' },
  { id: 'all_lanterns', title: 'Bright Light', emoji: '✨', hint: 'Light all 5 Virtue Lanterns' },
  { id: 'visit_harp', title: 'Worship Explorer', emoji: '🎵', hint: 'Visit Worship Hill' },
  { id: 'play_harp', title: 'Praise Musician', emoji: '🎶', hint: 'Play the Golden Harp' },
  { id: 'watch_video', title: 'Kids TV Fan', emoji: '📺', hint: 'Play any video or Short' },
  { id: 'bedtime_sky', title: 'Night Sky Star', emoji: '🌙', hint: 'Switch to Bedtime Night sky' },
  { id: 'memory_champ', title: 'Memory Champion', emoji: '🎮', hint: 'Win Bible Memory Match' },
  { id: 'star_follower', title: 'Star Follower', emoji: '⭐', hint: 'Complete Nativity Gift Game' },
  { id: 'brave_helper', title: 'Brave Helper', emoji: '🐋', hint: 'Guide Jonah to Nineveh' },
  { id: 'ark_captain', title: 'Ark Captain', emoji: '⛵', hint: 'Board all pairs in Ark Pair-Up' },
  { id: 'trivia_hero', title: 'Trivia Hero', emoji: '🧠', hint: 'Score 4/5 in Bible Trivia' },
];

export const ARK_ANIMALS = [
  { id: 'lion', emoji: '🦁', name: 'Lion', sound: 'Roar!', color: '#f59e0b' },
  { id: 'elephant', emoji: '🐘', name: 'Elephant', sound: 'Trumpet!', color: '#64748b' },
  { id: 'giraffe', emoji: '🦒', name: 'Giraffe', sound: 'Tall & proud!', color: '#eab308' },
  { id: 'lamb', emoji: '🐑', name: 'Lamb', sound: 'Baa baa!', color: '#10b981' },
  { id: 'dove', emoji: '🕊️', name: 'Dove', sound: 'Peace & hope!', color: '#0ea5e9' },
  { id: 'turtle', emoji: '🐢', name: 'Turtle', sound: 'Steady wins!', color: '#16a34a' },
];

export const BIBLE_TRIVIA_QUESTIONS = [
  {
    q: 'Why did Noah build a giant wooden ark?',
    options: ['Because God asked him to & he obeyed', 'To race across the lake', 'To catch big clouds'],
    correct: 0,
    note: 'Genesis 6:22 — Noah did everything just as God commanded him!',
  },
  {
    q: 'What animal swallowed Jonah in the Bible story?',
    options: ['A giant frog', 'A great big fish', 'A friendly penguin'],
    correct: 1,
    note: 'Jonah 1:17 — Jonah prayed inside the big fish and God rescued him!',
  },
  {
    q: 'What shone brightly in the sky above Baby Jesus?',
    options: ['A giant kite', 'A bright special star', 'A flying lantern'],
    correct: 1,
    note: 'Matthew 2:9 — The star led the Wise Men straight to Jesus!',
  },
  {
    q: 'When can kids talk to Jesus in prayer?',
    options: ['Only on Sundays', 'Only at bedtime', 'Anytime, anywhere!'],
    correct: 2,
    note: 'Philippians 4:6 — Jesus loves hearing from you morning, noon, and night!',
  },
  {
    q: 'What sign did God put in the clouds as His promise to Noah?',
    options: ['A glowing rainbow', 'A snow castle', 'A purple mountain'],
    correct: 0,
    note: 'Genesis 9:13 — God keeps every promise He makes!',
  },
];

export const NATIVITY_GIFTS = [
  {
    id: 'gold',
    emoji: '👑',
    name: 'Gold',
    meaning: 'For Jesus, our true King!',
    color: '#f59e0b',
  },
  {
    id: 'frankincense',
    emoji: '✨',
    name: 'Frankincense',
    meaning: 'A sweet scent for worship & prayer!',
    color: '#0ea5e9',
  },
  {
    id: 'myrrh',
    emoji: '💜',
    name: 'Myrrh',
    meaning: 'A precious spice showing God’s deep love!',
    color: '#8b5cf6',
  },
];

export const JONAH_STEPS = [
  {
    prompt: 'God asks Jonah to go tell the city of Nineveh about His love. What should Jonah do?',
    choices: [
      { label: 'Sail toward Nineveh & obey God', right: true, note: 'Yes! Listening cheerfully makes God smile!' },
      { label: 'Run away and hide on a boat', right: false, note: 'Uh oh! A storm starts rolling in — try listening to God!' },
    ],
  },
  {
    prompt: 'Inside the big fish, Jonah feels scared and sorry. What can he do first?',
    choices: [
      { label: 'Say a prayer to God for help', right: true, note: 'Wonderful! God hears every prayer, even in the ocean!' },
      { label: 'Stay grumpy in the dark', right: false, note: 'Talking to God helps us feel brave and hopeful — try again!' },
    ],
  },
  {
    prompt: 'The whale splashes Jonah safely onto the sunny beach! Now what?',
    choices: [
      { label: 'Share God’s love with Nineveh!', right: true, note: 'Splash! Hooray! The whole city learned about God’s kindness!' },
      { label: 'Take another nap in the sand', right: false, note: 'Nineveh is waiting to hear the good news — let’s go!' },
    ],
  },
];

export const MEMORY_GAME_PAIRS = [
  {
    id: 'ark',
    emoji: '🌈',
    label: "Noah's Ark",
    lesson: 'God keeps every promise!',
    ref: 'Genesis 9:13',
    color: '#2596be',
  },
  {
    id: 'jesus',
    emoji: '⭐',
    label: 'Baby Jesus',
    lesson: 'God gave us His greatest gift!',
    ref: 'Luke 2:11',
    color: '#e04f6e',
  },
  {
    id: 'prayer',
    emoji: '🙏',
    label: 'Prayer',
    lesson: 'Talk to Jesus anytime!',
    ref: 'Philippians 4:6',
    color: '#0ea5e9',
  },
  {
    id: 'harp',
    emoji: '🎵',
    label: 'Golden Harp',
    lesson: 'Praise the Lord with joy!',
    ref: 'Psalm 98:4',
    color: '#8b5cf6',
  },
  {
    id: 'dove',
    emoji: '🕊️',
    label: 'Peace Dove',
    lesson: 'God brings peace and hope!',
    ref: 'Genesis 8:11',
    color: '#10b981',
  },
  {
    id: 'lantern',
    emoji: '🏮',
    label: 'Virtue Lantern',
    lesson: 'Let your kindness shine bright!',
    ref: 'Matthew 5:16',
    color: '#f59e0b',
  },
];
