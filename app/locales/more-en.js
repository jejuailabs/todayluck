// Home hero, daily report card, check result, lotto lab, dream board, charm suggestions, love card and share window.
// daily.rel: today's day element against mine: same, I feed it, I overcome it, it overcomes me, it feeds me.
export default {
  ui: {
    haDraw: 'Pull', haTarot: 'Flip', haCookie: 'Crack', htDraw: 'Vibe', htTarot: 'Tarot', htCookie: 'Cookie',
    crDone120: 'Full analysis · 120 questions done', crDone48: 'Deep analysis · 48 questions done', crAxes: '4 main axes', crTraits: '24 finer traits', crSteady: ['Changeable', 'Balanced', 'Consistent'], crFour: 'You in four areas', crBase: '(24 traits · from {n} questions)', crNext: 'Take this result further', crLove: 'Take my love temperature', crSaju: 'Combine with my elements', crFull: 'AI Full Reading Report',
    frLoveTitle: 'My love temperature (20 questions)', frLoveGo: 'Take the test', frLoveNeed: 'Your love style, best matches and opposites can be woven into the report.', frReady: 'Report data collected', frReadyAll: 'Everything is in! You can get the deepest reading.', frReadyMore: 'Fill in what’s missing with the buttons below and the report gets sharper and deeper.',
    loNot: 'Not yet', loAddType: 'Add my type +', loAddBirth: 'Add my birthday +', loEl: '{x} energy', loFuse: 'Day to day you are {head}: {tone}. In love, that comes out as <b>{ty}</b>.', loFuseEl: 'Your {head} is {tone}. In love, it shows up as <b>{ty}</b>.', loFuseType: 'Your {head} side comes out in love as <b>{ty}</b>.',
    psTitle: 'Share', psCopy: 'Copy link', psNote: 'Link copied! Paste it into any chat.', psDone: 'Copied!', psX: 'X (Twitter)', psThreads: 'Threads', psFacebook: 'Facebook',
    llAria: 'Number combination lab', llKicker: 'LOTTO LAB · COMBINATIONS', llTitle: 'Draw with a statistics filter', llHistory: 'Past results (Korea)', llNote: 'Every lottery draw is <b>independent</b>, so no method raises your real chance of winning. These filters only avoid the most common patterns, where a prize is shared by more people. Have fun mixing.', llEmpty: 'Press the button below to make a set', llPick: 'Draw 6 with this filter', llCharm: 'Make today’s lucky-number charm', llSum: 'Sum', llOdd: 'Odd/Even',
    drAria: 'Today’s daily report', drKicker: 'TODAY · DAILY REPORT', drLunar: 'Lunar date {m}/{d}', drBefore: 'Day before {x}', drAfter: 'Day after {x}', drStrong: 'Strong <b>{x}</b>', drPillars: 'Today’s pillars', drYear: 'Year', drMonth: 'Month', drDay: 'Day (today)', drDesc: 'Today is a <b>{x}</b> day. {line}', drNoBirth: 'Add your birthday to see <b>how today fits you and what it tops up</b>.', drAdd: 'Add birthday', drLink: 'You and today', drBonus: '✨ Today naturally tops up the <b>{x}</b> you’re short of!',
    daTitle: 'Dreams people often have', daLead: 'Common dreams and how they are usually read, with a few tips on daily luck, tarot and the elements along the way.',
    cfAria: 'A charm picked for you',
  },
  lotto: { balanced: ['All-round', 'Passes every filter below'], oddeven: ['Odd & even', '3:3 or 4:2 split'], highlow: ['High & low', 'Even spread of 1–22 / 23–45'], sum: ['Middle sum', 'Total between 100 and 175'], noconsec: ['No neighbors', 'No numbers in a row'], ends: ['Mixed endings', 'Few shared last digits'], random: ['Pure random', 'Six numbers, no filter'] },
  daily: {
    el: ['The urge to begin and branch out is strong.', 'Expression, passion and warmth between people are rising.', 'The power to stay centered and build calmly is strong.', 'Sorting, deciding and finishing carry clear strength.', 'Thoughts deepen and things flow with ease.'],
    terms: ['Minor Cold', 'Major Cold', 'Start of Spring', 'Rain Water', 'Awakening of Insects', 'Spring Equinox', 'Clear and Bright', 'Grain Rain', 'Start of Summer', 'Grain Buds', 'Grain in Ear', 'Summer Solstice', 'Minor Heat', 'Major Heat', 'Start of Autumn', 'End of Heat', 'White Dew', 'Autumn Equinox', 'Cold Dew', 'Frost’s Descent', 'Start of Winter', 'Minor Snow', 'Major Snow', 'Winter Solstice'],
    rel: [['Same grain', 'Today’s energy looks just like yours, so trust your pace and press on.'], ['You feed today · Expression', 'Your energy flows outward easily. Send out your words, writing or work.'], ['You lead today · Results', 'A great day to set a goal, sort and finish. Wrap up one thing you’ve put off.'], ['Today tests you · Balance', 'Things around you are a bit intense, so mind your condition and breathing before big plans.'], ['Today feeds you · Recharge', 'Today’s energy holds you up naturally. Draw strength from learning, rest and good people.']],
  },
  tone: ['growing, and first to reach out', 'warm and openly expressive', 'steady and long protecting', 'clear, with firm standards', 'deep, and gently seeping in'],
  dreams: [
    ['Pig · fortune', 'A huge pig comes running into the house', 'Often read as a sign of unexpected income or good news. Don’t let even a small chance slip by.'],
    ['Sky · flying', 'Rising lightly into the sky without wings', 'It suggests a weight lifting and your view widening. A good time for the first step of a plan you’ve put off.'],
    ['Teeth · change', 'A loose tooth comes out cleanly', 'Many read it as a long-standing worry or relationship being settled and a new chapter opening. Look at your day with a light heart.'],
    ['Clear water', 'Dipping your feet in a clear mountain stream', 'Seen as a sign of a settled mind and clearer energy. If there’s something to decide, calmly set your standard.'],
    ['Exam · running late', 'Running out of time before a big exam', 'Often the wish to do things perfectly, reflected in a dream. Finish just one task first today and you’ll feel much lighter.'],
    ['Gold · gifts', 'A stranger hands you a shining key or a gold ring', 'Read as a new connection or the key to a problem being close by. Keep the door to conversation a little more open than usual.'],
  ],
  tips: [
    ['Today’s fortune', 'Check the grain of your day first', 'Put the feeling from your dream next to today’s energy and your priorities get much clearer.', 'Pull today’s you'],
    ['One tarot card', 'If a scene stays with you, flip one card', 'Hold one word from the dream in mind and the card shows which way your heart is leaning.', 'Flip a card'],
    ['Five elements', 'A dream that repeats may point to a missing element', 'Check the balance of your elements by birth date and time, and see what to top up today.', 'See my elements'],
    ['Twelve months', 'Read this month’s flow beside your dream', 'Next to the month-by-month flow, the context of good dreams and warning dreams is easier to see.', 'Twelve-month flow'],
    ['64 types', 'Which side of me dreams like this?', 'Add two finer axes to get one of 64 types and enjoy spotting your inner patterns.', '64-type ranking'],
    ['Love temperature', 'If someone was in the dream, check your love style', '20 questions for your love temperature, a card with your type and element, and who suits you.', 'Take my temperature'],
  ],
  // charm suggestions. fix: [name of the charm that tops up this element, what it does]
  funnel: {
    fix: [['Sprout Charm', 'Adds starting power when things have stalled.'], ['Ember Charm', 'Wakes up cooled drive and confidence.'], ['Steady Charm', 'Holds a wavering heart firmly.'], ['Clarity Charm', 'Sharpens a blurry standard.'], ['Flow Charm', 'Loosens stuck talks and ideas.']],
    numbers: { kicker: 'LOTTO CHARM · TODAY', title: 'Keep the energy of [{x}]', desc: 'Stamp today’s six numbers with your name and personal sigil under the T·L seal, then keep it or send it to a friend.', price: '1,000 won · beta', badge: 'Giftable', cta: 'Make a number charm' },
    draw: { kicker: 'TODAY · TOP UP {lack}', title: 'Strong {top} today · {fix} for {lack}', desc: '{tip} Save one charm matched to your result, or engrave a name on it.', price: '500 won · first charm free', badge: 'T·L seal', cta: 'Top up today' },
    hot: { kicker: 'LOVE LOCK · KEEP IT', title: 'Lock good love energy into a charm', desc: 'Turn two names or a wish into a charm with its own sigil and pass it on quietly by link.', price: '1,000 won · beta', badge: 'Names engraved', cta: 'Engrave a love charm' },
    warm: { kicker: 'LOVE WARM · TURN IT UP', title: 'A custom charm to refill the flutter', desc: 'Turn two names or a wish into a charm with its own sigil and pass it on quietly by link.', price: '1,000 won · beta', badge: 'Names engraved', cta: 'Engrave a love charm' },
    dream: { kicker: 'DREAM RESET · LET GO OR KEEP', title: 'Shake off the uneasy dream, hold on to the good one', desc: 'Put one line from today’s dream on your own charm with the T·L seal and lighten your heart.', price: '500 won · beta', badge: 'Sigil engraved', cta: 'Make my charm' },
  },
};
