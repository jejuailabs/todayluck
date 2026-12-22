// “More” content for the twelve-month flow (#report/year). Indexed by [relation 0~4][variant 0~1].
// relation: 0 same · 1 I create · 2 I control · 3 controls me · 4 creates me
export default {
  ui: {
    yearMore: 'More', yearLess: 'Close', yearMoreAria: 'More about month {n}',
    ydFlow: 'This month’s flow', ydGuide: 'By area',
    ydWork: 'Work · Study', ydLove: 'Love · Relationships', ydMoney: 'Money · Spending', ydHealth: 'Energy · Health',
    ydDo: 'Try this', ydCare: 'Watch out', ydLucky: 'Lucky picks',
    ydKeyword: 'Word', ydColor: 'Color', ydNumber: 'Number',
    ydPillar: 'Pillar of the month {pillar} · {god} tone',
    ydEl: 'Stem {a} · Branch {b}',
    ydColorLead: 'A color that feeds the {el} energy',
  },
  gods: ['Peer', 'Output', 'Wealth', 'Officer', 'Resource'],
  season: [
    'This is the 丑 earth month at the turn of the year. As the soil begins to thaw under the ice, it is a good month to quietly gather and store what happened.',
    'With the start of spring the first 寅 wood month opens. Like seeds lifting their heads after winter, the strength for a fresh start rises.',
    'In the 卯 month the spring wood grows at full speed. Wood energy is plentiful, so learning and reaching out go especially well.',
    '辰, the last earth month of spring, holds moisture in the soil. A good month to tend what you planted and get ready for the next season.',
    'The fire energy of early summer rises in the 巳 month. Strength gathers in things that express themselves and show up.',
    'The summer sun stands highest in the 午 month. Fire energy peaks here, and passion and activity grow with it.',
    'At the tail of the heat, 未 earth holds the warmth. A good month to look back over the road and adjust your pace.',
    'Early autumn sharpens the metal in the 申 month. Time to tidy what has scattered and tie off the harvest.',
    'Right in the middle of autumn, the 酉 month gathers the crop. Metal energy turns clear, so strengths and weak spots show plainly.',
    'Late autumn, 戌 earth, brings the harvest in. A month to store what you have gathered and finish it off well.',
    'The first winter water begins to flow in the 亥 month. Thoughts deepen, and resting refills you.',
    'The 子 month is like the deepest winter night. Water energy is at its lowest and most inward, so settle your mind and care for your inner world.',
  ],
  core: [
    [
      ['The companion energy of your peer is on your side this month — share what you have been dragging alone and it gets twice as light.', 'Luck comes when you move hand in hand with friends or colleagues, so ask for help first and make your own share clear.'],
      ['The same energy adds force to you this month. Put what you want in front of you and push forward.', 'Still, conviction and stubbornness are one sheet apart: speak your mind, then listen once more to what the other side says.'],
    ],
    [
      ['The output energy flows outward this month, so ideas and skills that were inside get their chance to be seen.', 'Results follow what you make, say and show — put it out before it is perfect.'],
      ['Your expressive energy softens this month. Use the skill in your hands to finish small things.', 'Finishing a postponed chore or a piece of handwork one by one brings more satisfaction than a big goal.'],
    ],
    [
      ['The wealth energy you govern is in the air: what you started ripens into a visible result.', 'What you gather and tidy stays in your hands — finish the statements and papers you put off.'],
      ['A wealth month makes numbers and reality sharp. Concrete figures work better than vague plans.', 'Write down what comes in and what goes out, and you will spot the leak that makes next month much easier.'],
    ],
    [
      ['The officer energy that governs you enters this month: rules and responsibility firm you up.', 'Want a little less and your tasks turn clear, while trust around you builds at the same time.'],
      ['In an officer month, what you are responsible for can feel heavy. Set the order, do one at a time, and it turns into growth.', 'So you do not tire caring for everyone, fix your days off and one thing to decline in advance.'],
    ],
    [
      ['The resource energy that feeds you arrives this month: learning and receiving work well.', 'A good teacher, a book or one line from a senior stays with you — go and listen first.'],
      ['A resource month is for filling inward rather than sending out. Rest, reading and looking back raise your energy.', 'Do not rush; receive what comes, and you will have strength saved for next month.'],
    ],
  ],
  link: {
    same: 'Your birth-day sign and this month’s sign are the same. The familiar rhythm continues, so it is a good month to keep your own pace.',
    clash: 'Your birth-day sign and this month’s sign face each other. Put big decisions off a day and double-check words and paperwork.',
    pair: 'Your birth-day sign and this month’s sign form a pair. People’s help or good news comes in gently.',
    triad: 'Your birth-day sign and this month’s sign make a team. Moving together with others picks up speed.',
    plain: 'Your birth-day sign and this month’s sign pass quietly together. Keep doing what you have been doing and it stays.',
  },
  domains: [
    [
      ['Splitting roles with colleagues makes work go faster. Hand one task you have been dragging alone to someone who can join in.', 'A friend-like ease reads as charm this month. An unexpected flutter can come out of a conversation with an old connection.', 'Sharing costs or a shared item pays off. Keep shared spending in a note, not just in words.', 'Meeting people and laughing lifts your energy, but long gatherings pile up tiredness. Set a time to head home.'],
      ['Your expertise and individuality show clearly this month. Put one of your own ways forward with confidence at work.', 'Honest feelings reach the other person now. Just decide in advance what to give in on and what to hold.', 'This month you can put what you earn to work your own way. Money spent on a skill or tool you wanted stays with you.', 'With energy to spare, you may push exercise too far. When muscles ache, take a day off and keep your pace.'],
    ],
    [
      ['Work shown to others shines: proposals, talks, creative pieces. Lower the finish bar a little and show it first.', 'Expression grows love now. Put a moment you were thankful for into a word or a note, and the bond deepens.', 'A good month to make income from talent and ideas. A side project or sharing what you know can turn into pocket money.', 'Talking and making pour energy out, so your neck and shoulders stiffen. Keep your neck warm and drink water often.'],
      ['A good month to finish things your hands already know. Closing one postponed task opens the next one cleanly.', 'Making something together or sharing food brings hearts closer.', 'What you make or mend turns into savings this month. Fixing what you have leaves more money than buying new.', 'A hand hobby or cooking is good for stress. Try to end late-night work before midnight.'],
    ],
    [
      ['Results show up in front of you this month. Focus on the closing report for what is already under way, and take on only a little new work.', 'What you have built together shows as fruit. Keep a date or an anniversary and tell the other person you are thankful.', 'Good for income arriving or a delayed settlement coming through. Set aside part of what comes in as savings, without fail.', 'Eating well is energy, but overeating is its opposite. Pair digestible meals with a light walk.'],
      ['This month checks results with numbers and standards. Write your goals as figures and mark your progress where you can see it.', 'Conditions and practicalities look clearer than feelings now. Talking calmly about money and plans deepens trust.', 'Check your budget, subscriptions and fixed costs. Plugging one leak pays off big.', 'When absorbed in work you may skip meals. Eat at set times and keep your bedtime regular.'],
    ],
    [
      ['Keeping responsibility and procedure makes you solid. Check deadlines and your checklist carefully.', 'Reliability in keeping manners and promises reads as attractive. Just break a heavy mood with one light joke.', 'A month to cut waste and firm up fixed costs. Nothing prepares you better than keeping the savings you promised yourself.', 'Tension stiffens your shoulders and neck. Change posture, stretch, and let tension go with enough sleep.'],
      ['Requests and duties pile up this month. Set priorities and find the wisdom to hand one back politely.', 'You feel rewarded when others lean on you, but say your own needs honestly so it does not crush you.', 'Household, family or official spending may grow. Sleep on big expenses a night and mistakes get fewer.', 'Responsibility makes it easy to push back sleep and meals. Put your own rest time on the calendar first.'],
    ],
    [
      ['A good month for new skills, certificates and meeting a good teacher. Go and find the senior or the book you are curious about.', 'Things the other person teaches you, or a new place, grow the relationship. A hobby learned together fills the talk.', 'Money spent on learning is the investment that lasts. Before an impulse course purchase, check the curriculum once more.', 'Rest is the best medicine this month. Fill your heart with a nap, a walk and a book.'],
      ['Now is the time to take in more than you send out. In meetings listen first, take notes on advice and act on just one.', 'The other person’s care seeps in and warms you. When you feel thankful, say so straight away.', 'Savings and low-cost self-study pay off more than big spending. Pick just one piece of advice you received and act on it.', 'Energy gathers inward, so your body likes warmth. Keep warm and lie down early.'],
    ],
  ],
  actions: [
    [['Ask for one piece of help you want today, in person', 'Reach out once to someone you have been meaning to check in with'], ['Write one thing you want in large letters where you will see it', 'Say your view, then hear the other person out to the end']],
    [['Share one thing you made or wrote with the world', 'Send one line of thanks as a message'], ['Finish one small postponed task before today ends', 'Make or tidy something with your hands']],
    [['Wrap up one delayed statement or tidy-up', 'Set part of the money that came in aside as savings'], ['Write this month’s budget and fixed costs as numbers', 'Cancel or trim one subscription or membership']],
    [['Pick the single most important task today and focus on it', 'Check the deadline or checklist once more'], ['Mark this month’s days off on the calendar first', 'Politely decline one thing you would rather not do']],
    [['Look up one book, course or person you wanted to learn from', 'If you heard a good line, write it down in your notes'], ['Refill with a 20-minute nap or a walk', 'Pick just one piece of advice you heard and act on it']],
  ],
  caution: [
    ['So your own work does not wait behind every favour, it is fine to put one off politely.', 'If your own standard is too strict, you stop hearing the help around you. Ask once more before you decide.'],
    ['So words do not run ahead and scatter more plans, put one down before you start the next.', 'So you do not carry several half-cooled tasks at once, start with the one closest to done.'],
    ['Do not get giddy just because the harvest shows. Set some aside so you do not spend all that came in.', 'So numbers do not crowd out the people around you, leave a kind word for someone you are thankful for.'],
    ['Trying to carry every duty alone wears you out. Set the standard and hand one thing over.', 'So responsibility does not push your body back, keep your bedtime first in line.'],
    ['So good stories do not delay your decisions, pick one thing you learned and put it to use.', 'So receiving without giving back does not leave you flat, pass one line of what you learned to someone else.'],
  ],
  keyword: [['Side by side', 'My light'], ['First show', 'Hands’ touch'], ['Share', 'The count'], ['Solid', 'Comma'], ['Teacher', 'Margin']],
};
