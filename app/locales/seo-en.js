// AEO·SEO guide content for every view. Pure data (no DOM) so api/share previews can import it too.
const p = (title, desc, keywords, heading, lead, faqs) => ({ title, desc, keywords, heading, lead, faqs });

export default {
  ui: {
    guideLabel: 'About this page · FAQ',
    open: 'Open',
    faqTitle: 'Frequently asked questions',
    keywordsTitle: 'Related keywords',
    siteName: 'TODAYLUCK',
    brandLine: 'Pull today’s you.',
    toPage: 'Go to this page',
  },
  pages: {
    home: p(
      'TODAYLUCK — Daily fortune, AI palm & face reading, 64 MBTI types, saju elements, tarot, fortune cookie',
      'Pull today’s you, crack a fortune cookie, flip a tarot card, read your saju elements, try AI palm & face photo readings, climb the 64-type MBTI rarity ladder and pick a 500-won fashion charm. A free daily fortune web app in Korean, English, Japanese and Chinese.',
      ['daily fortune', 'TODAYLUCK', 'free fortune telling', 'AI palm reading', 'AI face reading', '64 MBTI types', 'saju elements', 'daily tarot', 'fortune cookie', 'fashion charm'],
      'What is TODAYLUCK?',
      'TODAYLUCK is a free daily fortune web app that pulls a slightly different you each day and fills your day’s five energies with five small plays. It brings together Daily Vibe, Frequency, Fortune Cookie, Tarot and Lucky Numbers with saju elements, career strengths, chemistry, yearly flow, dream reading, AI palm & face photo readings, the 64-type MBTI rarity ranking, the Charm Workshop and the Charm Shop in one place.',
      [
        ['Is TODAYLUCK free?', 'Yes. Daily Vibe, Frequency, Fortune Cookie, the one-card daily tarot, Lucky Numbers, personality checks and saju elements are free without signing in. Sign in and your records and daily routine dashboard follow you across devices.'],
        ['What can I do here?', 'Five daily plays (Daily Vibe, Frequency, Fortune Cookie, Tarot, Lucky Numbers), 12/48/72-question personality checks and the 64-type rarity ranking, saju elements, career strengths, chemistry, twelve-month flow, dream reading, AI palm & face photo readings, the Charm Workshop, the 500/1,000-won fashion charm shop and the Five-Element Table for friends.'],
        ['Are palm and face photos stored?', 'No. Photos are resized on your device to at most 1024px and sent only for AI analysis; they are never stored on the server or device. Only the reading text and keywords stay in your account.'],
        ['Which languages are supported?', 'Korean, English, Japanese and Simplified Chinese. Switch from the language picker at the top right or with ?l=ko, ?l=ja, ?l=zh in the address.'],
      ]
    ),
    draw: p(
      'Daily Vibe — Pull today’s you | TODAYLUCK',
      'Pull the lever and print today’s vibe: a one-day personality mixed from your usual MBTI, today’s mood and the day’s elements. Save the result as an image or short video and share it.',
      ['daily vibe', 'today’s me', 'pull today’s you', 'daily MBTI', 'today’s mood', 'today’s fortune', 'TODAYLUCK'],
      'What is Daily Vibe and how do I play?',
      'Daily Vibe is TODAYLUCK’s signature play: pull the printer lever down and a ticket with today’s vibe comes out. It shows how today’s you differs from your usual type, today’s elements, a lucky line and a matching tarot card. You can save the result as an image or a short video and share it with friends.',
      [
        ['How do I pull today’s vibe?', 'On the home screen or #draw, drag the lever all the way down or press the pull button. Once today’s vibe is set, it stays the same for the rest of the day.'],
        ['What if today’s type differs from my usual MBTI?', 'That is normal. Today’s vibe blends your usual type with today’s mood, elements and sign. Your own quiz result and the “by friends” view are shown separately on My Vibe.'],
        ['Can I save or share the result?', 'Yes. Save it as an image from the result panel, or on a phone as a short video to share.'],
        ['Can I compare with friends?', 'Yes. Invite a friend to answer questions about you and compare their answers with yours on My Vibe and Friends.'],
      ]
    ),
    frequency: p(
      'Frequency — Tune today with animal, sign, job, mood and tarot | TODAYLUCK',
      'Switch on five signals (zodiac animal, star sign, what you do, today’s mood, tarot), turn the dial and tune into today’s frequency. The more signals light up, the clearer the reading.',
      ['today’s frequency', 'daily energy', 'radio play', 'zodiac animal', 'star sign', 'today’s mood', 'daily tarot'],
      'How does the Frequency play work?',
      'Frequency reads today’s you through five signals — zodiac animal, star sign, what you do, mood and tarot — like tuning a radio. Signals already known from your profile fill in automatically; tap the rest to set them. Light all five, turn the dial and TODAYLUCK shows today’s frequency with a matching line.',
      [
        ['How do the signals get filled in?', 'With a saved birthday the animal and star sign fill themselves in. Pick what you do and today’s mood by tapping, and the tarot signal uses today’s card.'],
        ['Can I change a signal?', 'Signals you picked by hand can be changed by tapping the button again. Animal and sign follow your profile birthday.'],
        ['What do the five signals do?', 'The dial spins harder with each signal you switch on. When all five are lit, today’s frequency is complete and can be saved as an image or shared.'],
      ]
    ),
    cookie: p(
      'Fortune Cookie — Crack it for today’s line | TODAYLUCK',
      'Pull a crisp online fortune cookie apart and read the line for today. Save the message as an image card and share it with friends. Free.',
      ['fortune cookie', 'online fortune cookie', 'today’s message', 'daily quote', 'free fortune cookie', 'daily fortune'],
      'How do I crack today’s fortune cookie?',
      'Today’s Fortune Cookie is a free play where you split an online cookie to pull out a line for the day. Grab the cookie, pull sideways and it cracks open. When you like the line, save it as an image card or share it with a friend.',
      [
        ['How often can I crack it?', 'Today’s fortune cookie is set once a day. Once cracked, the same line stays for that day.'],
        ['Can I re-pull if I don’t like it?', 'Today’s line stays for the day. Come back tomorrow for a new cookie.'],
        ['Can I share the result?', 'Yes. Use the save-image or share button on the result to send today’s line to a friend.'],
        ['How is the line chosen?', 'It is chosen by TODAYLUCK’s own rule from your birthday and today’s date. Please read it for fun.'],
      ]
    ),
    tarot: p(
      'Daily Tarot — Draw one card for today | TODAYLUCK',
      'Flip one card that draws you and read today’s tarot message with the day’s theme and advice. Save it as an image or share it. Two- and three-card spreads are also available.',
      ['daily tarot', 'one card tarot', 'tarot card of the day', 'draw tarot', 'tarot meaning', 'today’s fortune'],
      'How do I read today’s one-card tarot?',
      'Today’s Tarot is TODAYLUCK’s daily draw: pick one card that catches your eye from the shuffled deck and flip it. You get the card’s symbol, the theme of the day and a piece of advice. When signed in, AI can write a combined reading with today’s vibe.',
      [
        ['How many cards can I draw a day?', 'Today’s tarot is one card a day. Once drawn, the same card stays for that day.'],
        ['What is different about the 2- and 3-card spreads?', 'One card gives a single message for today. Two cards split the question into two positions, and three cards read the flow of past, present and next.'],
        ['How does the AI reading work?', 'When signed in, press the AI reading button under the result. Claude writes from today’s vibe, elements, the card and the topic. Three free readings a day.'],
        ['Can I save a tarot result?', 'Yes. Save the result as an image or keep it as a spread record and see it again on the Records page.'],
      ]
    ),
    spread2: p(
      'Two-card Tarot Spread — Now and next | TODAYLUCK',
      'Draw two cards to split a question into where things stand and where they are heading. Pick a topic and read both positions with an optional AI reading.',
      ['two card tarot', 'tarot spread', '2 card tarot', 'tarot layout', 'daily tarot', 'relationship tarot'],
      'When does a two-card tarot spread fit?',
      'The two-card spread reads one question across two positions. It fits well when you want to compare two sides — how you feel now and where it is going, or your thought and the other person’s. Choose a topic (love, work, money, body) for position readings that match it.',
      [
        ['How is it different from one card?', 'One card gives a short message for today; two cards split the situation and direction across two positions.'],
        ['How do I pick a topic?', 'Tap love, work, money or body — the card text and supporting lines change to match the topic.'],
        ['Do I need to sign in?', 'Spreads are free to read now. Signing in keeps your records across devices and lets you use the AI reading.'],
      ]
    ),
    spread3: p(
      'Three-card Tarot Spread — Past, present, next | TODAYLUCK',
      'Read the flow of the past, present and next with three tarot cards. Topic-based readings for each position, an AI summary, image saving and sharing are included.',
      ['three card tarot', 'tarot spread', '3 card tarot', 'past present future tarot', 'tarot layout', 'daily tarot'],
      'How do I read a three-card tarot spread?',
      'The three-card spread places three cards as past, present and next — the most familiar layout. It is good when you want to see where a worry came from and where it is heading. Pick a topic to get a different reading for each position and advice for now.',
      [
        ['How are the three positions set?', 'The cards land in the order you drew them — the start of the flow, now and next. Each position is explained on the result screen.'],
        ['Can I change the cards?', 'Your draw is saved as today’s record. For another question, change the topic and read again; past records stay on the Records page.'],
        ['Is there an AI reading?', 'Yes. After signing in, press the AI reading button to get a full reading from today’s vibe, elements, cards and topic.'],
        ['How do I save or share it?', 'Save the result card as an image or send a link with the share button.'],
      ]
    ),
    numbers: p(
      'Lucky Numbers — Six numbers for today | TODAYLUCK',
      'Draw six lucky numbers matched to today’s energy. The numbers are set once a day and can be saved as an image or shared.',
      ['lucky numbers', 'lucky number 6', 'number draw', 'today’s numbers', 'lucky digits', 'daily fortune'],
      'How are today’s lucky numbers set?',
      'Today’s lucky numbers are six numbers drawn by TODAYLUCK’s own rule from today’s vibe, elements and the date. They are not pure random — they are set with the day’s energy. They appear on a number board and can be saved as an image or shared with friends.',
      [
        ['How many numbers are there?', 'Six numbers from single digits up to 99. Once drawn, the same numbers stay for the day.'],
        ['Can I use them for the lottery?', 'They are for fun only and do not guarantee any win. Please treat them lightly.'],
        ['Can I change the numbers?', 'Today’s lucky numbers stay for the day. Come back tomorrow for a new set.'],
      ]
    ),
    'report/saju': p(
      'Saju Elements — Read your five elements from your birthday | TODAYLUCK',
      'Build the pillars of your saju from birth date and time, and see which of the five elements — wood, fire, earth, metal, water — are strong or lacking on a bar chart, with tips and an AI reading.',
      ['saju elements', 'five elements', 'my saju', 'four pillars', 'birth date saju', 'lacking element', 'day master'],
      'How are the saju elements calculated and what do they tell me?',
      'The saju elements reading sets the four pillars (year, month, day, hour) from your birth date and time and shows how much of each element — wood, fire, earth, metal, water — you have. It explains your day master, the strongest element and the lacking element, and suggests small everyday tips for the element you lack.',
      [
        ['Do I need to know my birth time?', 'No. With just your birthday, the year, month and day pillars give your elements. Add your birth time and the hour pillar is calculated too.'],
        ['Where is my birthday stored?', 'Your birthday and time are saved only on your device and in your account. Your birthday is never shown to friends.'],
        ['What should I do if an element is lacking?', 'You get tips on colours, foods and habits for the lacking element. You can also try the 1-minute quest to fill today’s lacking element.'],
        ['Is there an AI saju reading?', 'Yes. After signing in, the AI reading button writes from your day master, element counts and today’s vibe. Three free readings a day.'],
      ]
    ),
    'report/job': p(
      'Career & Strengths — Work direction from MBTI and elements | TODAYLUCK',
      'See the work environments and strengths that suit your vibe (16 types), five elements and what you do. A fun reference when you are thinking about a job change or path.',
      ['career strengths', 'MBTI career', 'work style', 'aptitude test', 'career direction', 'work fortune'],
      'What does the career report tell me?',
      'The career & strengths report sums up how you work best and which environments suit you, drawn from your vibe (16 types), saju elements and what you do. It describes what kind of work fits, what conditions recharge you and which role in a team feels natural.',
      [
        ['What information does it use?', 'Your profile MBTI type, birthday and what you do. The fuller your profile, the more personal the reading.'],
        ['Should I decide my career from this?', 'It is a fun reference for self-understanding. For important decisions, think it through with real experience and experts.'],
        ['How do I get the AI career reading?', 'After signing in, press the AI reading button for a piece written from your vibe, elements and work.'],
      ]
    ),
    'report/compat': p(
      'Chemistry — Two people’s MBTI and elements | TODAYLUCK',
      'Enter two people’s MBTI types and birth dates to see a chemistry score, what clicks and what to watch for. Read it for fun with friends, partners and family.',
      ['chemistry', 'MBTI compatibility', 'five element compatibility', 'couple compatibility', 'chemistry test', 'friend compatibility'],
      'How is compatibility calculated?',
      'Chemistry compares two people’s vibes (16 types) and the elements of their birth dates to show a score, why you click, what to watch for and a conversation topic for today. Pick your MBTI types and add the other person’s birthday to include element chemistry.',
      [
        ['Do I need both birthdays?', 'No. MBTI types alone are enough, and adding the other person’s birthday brings in element chemistry too.'],
        ['Can I check friends and family, not just partners?', 'Yes. Compare any two people — partner, friend, colleague or family.'],
        ['Does a low score mean we don’t fit?', 'The score is a fun indicator. Even when it is low, use it as a hint to understand each other’s differences.'],
        ['Can I see today’s chemistry with a friend?', 'Yes. Answer a friend’s invite or look at today’s energies together on the Five-Element Table.'],
      ]
    ),
    'report/year': p(
      'Twelve Months — Monthly elements and flow for the year | TODAYLUCK',
      'See the monthly element flow for this year, last year and next year across twelve months from your birth date. Each month shows its energy and what fits it.',
      ['yearly fortune', 'monthly fortune', 'new year fortune', 'monthly elements', 'yearly flow', 'saju months'],
      'How do I read the yearly flow?',
      'The yearly flow calculates the monthly pillar for each of twelve months from your birth date and shows which element comes in each month and what is worth trying. You can look at last year, this year and next year.',
      [
        ['Why do I need a birthday?', 'Monthly energy depends on your birth year and day. Enter your birthday in your profile and it is calculated right away.'],
        ['How can I use the monthly reading?', 'Use the element of each month as a light hint for plans and habits.'],
        ['Can I look at other years?', 'Yes. Pick last year, this year or next year in the year menu to compare.'],
      ]
    ),
    'report/palm': p(
      'AI Palm Reading — Read your palm from a photo | TODAYLUCK',
      'Upload one photo of your palm and AI reads the life, head and heart lines and writes a title, keywords, line-by-line notes and one piece of advice for today. The photo is not stored.',
      ['AI palm reading', 'palm reading', 'palm photo', 'palm lines', 'life line', 'head line', 'heart line', 'AI palm test'],
      'How do I use the AI palm reading?',
      'The AI palm reading lets you upload a clear photo of your palm; AI reads the main lines (life, head, heart, fate and more) and writes a reading. The photo is resized on your device to at most 1024px, used only for analysis and never stored. The result gives a title, keywords, notes per line, an overall reading and one advice for today.',
      [
        ['What makes a good photo?', 'Take it in good light with the whole palm filling the frame and no blur. If it is too dark or the lines are covered, you will be asked to take it again.'],
        ['Is the palm photo stored?', 'No. It is resized on your device, sent only for AI analysis and never stored on the server or device. Only the reading text and keywords are saved.'],
        ['How accurate is it?', 'It is content for fun and reflection. Do not take it as a prediction about lifespan, illness, accidents, money or exams.'],
        ['Do I need to sign in? Is it free?', 'Photo readings are free when signed in and share the three daily AI readings limit.'],
      ]
    ),
    'report/face': p(
      'AI Face Reading — Read your face from a photo | TODAYLUCK',
      'Upload a front-face photo and AI reads the forehead, eyes, nose, mouth and overall impression into a title, keywords, part-by-part notes and one advice for today. The photo is not stored.',
      ['AI face reading', 'face reading', 'face photo', 'forehead eyes nose mouth', 'face test', 'AI face analysis'],
      'How do I use the AI face reading?',
      'The AI face reading takes a front-facing photo of your face; AI reads the forehead, eyes, nose, mouth and overall impression and writes a reading. The photo is resized on your device to at most 1024px, used only for analysis and not stored. The result gives a title, keywords, notes per part, an overall reading and one advice for today.',
      [
        ['What photo is good for a face reading?', 'A clear front-facing photo in good light. If a hat or mask covers the forehead, eyes, nose or mouth, you will be asked to take it again.'],
        ['Is the face photo stored?', 'No. It is resized on your device, sent only for AI analysis and never stored. Only the reading text and keywords are saved.'],
        ['What does the reading look at?', 'It interprets the shapes and impressions of the forehead, eyes, nose, mouth and overall face as a playful face reading. It does not guess gender, age, ethnicity or health.'],
        ['Can I read without a photo?', 'Yes. You can also pick the closest face shapes from the folded guide for a playful reading instead of a photo.'],
      ]
    ),
    'report/dream': p(
      'Dream Reading — Symbols in last night’s dream with AI | TODAYLUCK',
      'Write down last night’s dream or pick what appeared in it to see symbol readings. Your dreams stay private in your account, and AI can write a combined dream reading.',
      ['dream reading', 'dream meaning', 'dream symbols', 'AI dream reading', 'last night’s dream', 'dream journal'],
      'How do I read a dream?',
      'Dream reading takes a scene from last night’s dream or symbols you pick and explains what the symbol means and what to keep in mind today. Dreams are kept by date in your own records, and when signed in AI writes a combined reading for that dream.',
      [
        ['What if I don’t know any symbol?', 'Write the dream and TODAYLUCK finds known symbols in it. If none match, pick from the list below to read.'],
        ['Who can see my dream records?', 'Only you. They are saved on your device and in your account and are not shown to friends.'],
        ['How do I use the AI dream reading?', 'When signed in, write the dream and press the AI reading button for a piece about that dream. Three free readings a day.'],
        ['Should I trust the dream reading?', 'It is a playful reading of traditional symbols. Do not use it as the basis for important decisions.'],
      ]
    ),
    'report/full': p(
      'AI Full Reading Report — saju, 64-type, palm, face and records in one | TODAYLUCK',
      'One AI report weaving your element chart, this year’s twelve-month flow, your 64-type profile, AI palm and face readings and recent tarot and daily records together. Read chapter one free first.',
      ['AI report', 'full reading report', 'personal reading report', 'saju and 64 type', 'palm face report', 'TODAYLUCK report'],
      'What is the AI Full Reading Report?',
      'The AI Full Reading Report binds what you have recorded into one volume. It reads your element chart and 64-type profile, the rest of this year’s twelve months, your AI palm and face readings and the patterns in your recent tarot and daily records, then closes with a 30-day plan. Anything still missing shows a link to go and measure it.',
      [
        ['Can I publish it right now?', 'It is a beta preview while payments are being prepared. You can read the contents and a free chapter-one sample now, and publish as soon as payments open. You will not be charged.'],
        ['What goes into the report?', 'Your element chart, twelve-month flow, MBTI 64-type and detail traits, saved AI palm and face reading text, and the last 30 days of tarot and daily records. Anything missing is marked as not measured with a link.'],
        ['Is my personal data safe?', 'Your name and raw birth date are never sent to the AI. Only symbolic data such as elements, type and cards is used, and the result is kept for this visit only.'],
      ]
    ),
    rarity: p(
      'MBTI 64-Type Rarity Ranking — Detail traits and the full ladder | TODAYLUCK',
      'Add two detail axes — A/O (confident judgement · careful review) and H/C (open social · reserved distance) — to the 16 MBTI types for 64 types. Measure your detail type and find your rank in the full 64-type rarity ladder.',
      ['MBTI 64 types', '64 type rarity', 'rarest MBTI', 'MBTI ranking', 'MBTI detail type', 'personality type ladder', 'MBTI test'],
      'What is the MBTI 64-type rarity ranking?',
      'The 64-type rarity ranking adds two detail axes to TODAYLUCK’s 16 types to make 64 types and lists how rare each one is from rank 1 to 64. Six quick taps measure your detail type (for example ENFP-A-H), then you see your rank among the 64 and the four variants inside your usual 16-type family.',
      [
        ['How are the 64 types split?', 'Each of the 16 types combines with A/O (decisive judgement vs careful review) and H/C (open with people vs keeping distance): 16 × 4 = 64 types.'],
        ['How long does it take?', 'Pick your base 16 type and answer six binary choices — about a minute. If you don’t have a base type yet, pick one or find it with a personality check first.'],
        ['What is the rarity order based on?', 'It is a playful ladder arranged by tier inside TODAYLUCK. It is not real population statistics.'],
        ['Where is my detail type used?', 'Once saved, it appears on your home and My Vibe rarity card and in AI readings.'],
      ]
    ),
    quiz: p(
      'Personality Check — Free 12, 48 and 72-question tests | TODAYLUCK',
      'Find your 16 type with the 12-question Today’s Me check, the precise 48-question check or the 72-question deep check (120 questions in all). Strengths, watch-outs and detail traits are free.',
      ['personality test', 'free MBTI test', '48 question test', '120 question personality test', 'today’s me check', '16 types test'],
      'How are TODAYLUCK’s personality checks organised?',
      'TODAYLUCK has three lengths. The 12-question Today’s Me check reads today’s mood and thinking lightly; the 48-question precise check finds your usual 16 type; adding the 72-question deep part gives 120 questions and detail traits, strengths and watch-outs.',
      [
        ['Which check should I start with?', 'Start with the 48-question precise check for your usual vibe. The 12-question check is a light way in.'],
        ['Can I pause halfway?', 'Yes. Answers to the 48 and 72-question checks are saved on this device so you can continue later.'],
        ['Is it free?', 'Yes. All checks and results are free, and signed-in records follow you to other devices.'],
        ['How accurate are the results?', 'They are fun checks to help self-understanding, not a diagnosis or a substitute for professional counselling.'],
      ]
    ),
    quizDaily: p(
      'Today’s Me — 12-question daily personality check | TODAYLUCK',
      'Check today’s personality lightly with 12 questions. See how today’s you differs from your usual self and look back at the last seven days. Free.',
      ['today’s me check', '12 question personality test', 'daily personality check', 'today’s mood test', 'today’s MBTI'],
      'What is the 12-question Today’s Me check?',
      'The 12-question Today’s Me check asks how you think today across four axes (outward/inward, dream/real, heart/logic, flow/plan). The same twelve questions change slightly with the date, so you can see how today’s vibe moves from your usual one.',
      [
        ['Can I take it more than once a day?', 'One result is kept per day. Taking it again updates the result.'],
        ['How is it different from the usual personality check?', 'It asks about today’s mood and thoughts instead of your usual type, then compares the two.'],
        ['Where can I see the result again?', 'On the Today’s Me card on home or by date on the Records page.'],
      ]
    ),
    quizCore: p(
      '48-Question Personality Check — Find your 16 type | TODAYLUCK',
      'Measure your four personality axes precisely with 48 questions. Strengths, watch-outs, detail trait graphs and matching types are shown free.',
      ['48 question personality test', 'free MBTI test', 'precise personality check', '16 types test', 'trait test', 'free psychology test'],
      'How does the 48-question check work?',
      'The 48-question check uses a five-step scale (Not at all to Very much) to measure four personality axes and find your vibe among the 16 types. The result shows axis strength, detail traits, strengths, watch-outs and matching types, and can continue into the 72-question deep check.',
      [
        ['How long does it take?', 'About 5–7 minutes even at a relaxed pace. If you stop, answers are saved on this device to continue later.'],
        ['What is different in 120 questions?', '48 questions find the four core axes; adding 72 more (120 total) shows 24 detail traits in depth.'],
        ['Can I see results without signing in?', 'Yes. Results are saved on this device and free; signing in lets you continue across devices.'],
      ]
    ),
    quizDeep: p(
      '72-Question Deep Check — 120 questions, 24 detail traits | TODAYLUCK',
      'Add 72 questions to the 48-question check for 120 questions covering 24 detail traits. Strengths, watch-outs, surprising traits and responses at work, in love and under stress.',
      ['120 question personality test', 'deep MBTI test', '72 question test', 'detail trait test', 'free personality test', 'deep traits'],
      'What does the 72-question deep check add?',
      'The 72-question deep check continues after the 48-question core check. Together they total 120 questions covering 24 detail traits, showing strengths, watch-outs, unexpected traits and how you react at work, in love and under stress.',
      [
        ['Can I take it without the 48 questions?', 'The deep check continues after all 48 core questions; earlier answers are merged automatically.'],
        ['Is there an extra charge?', 'No, it is free. Signing in keeps the result in your account.'],
        ['How can I use the result?', 'Use the detail trait graph to see how you spend energy and where your strengths are, then compare with My Vibe and the rarity ladder.'],
      ]
    ),
    quizResult: p(
      'Personality Check Result — Your 16 type and detail traits | TODAYLUCK',
      'See your personality check result again: your 16-type code, axis strength, strengths, watch-outs, detail traits and the link to your 64-type rarity rank.',
      ['personality test result', 'MBTI result', '16 type result', 'trait graph', 'MBTI result meaning', 'personality result'],
      'What can I see on the result screen?',
      'The result screen shows your 16 type and code, the four-axis strength graph, strengths and watch-outs, detail traits and the most striking unexpected trait. If you completed the deep check it also covers work, love, stress and growth. You can share the result or move on to the 64-type rarity ladder.',
      [
        ['How do I see the result again?', 'Use the “See again” button on My Vibe or follow the link from the result screen.'],
        ['What if retaking the check changes my type?', 'The result updates to the new one. You can retake the check at any time.'],
        ['Can I compare results with friends?', 'Yes. Share from the result screen or invite friends to answer questions about your vibe.'],
      ]
    ),
    test: p(
      'Short Quizzes — Love temperature, recharge style, among friends | TODAYLUCK',
      'Three mini psychology quizzes from TODAYLUCK: how you are in love, how you recharge and who you are among friends. Each result gives a one-line summary and a short reading.',
      ['short psychology test', 'love temperature test', 'recharge style test', 'among friends test', 'mini quiz', 'fun test'],
      'What short quizzes are there?',
      'TODAYLUCK has three mini quizzes: “My Love Temperature” for how you are in love, “My Recharge Style” for how you recover energy and “Among Friends” for how you are with friends. Answer a few questions and get the closest result with an explanation.',
      [
        ['How long do they take?', 'About a minute each. You get the result immediately and can retake them.'],
        ['Which quizzes are there?', 'Love Temperature for your dating style, Recharge Style for how you rest and Among Friends for how you show up with friends.'],
        ['Can I share the result?', 'Yes. Use the share button on the result screen.'],
      ]
    ),
    type: p(
      '{name} ({type}) Personality Type — Traits, Strengths, Matches | TODAYLUCK',
      '{type} · {name}: {lead} See strengths and the types that fit you.',
      ['{type}', '{name}', '{type} personality', '{type} traits', '{type} strengths', '{type} match', 'MBTI type'],
      'What kind of personality type is {type} · {name}?',
      'An introduction to the {type} · {name} personality type. {lead} You can see representative strengths, watch-outs, the type that fits best and the type sharing your vibe.',
      [
        ['What is the biggest strength of {type}?', 'See the power and talent section of the type card for the strengths {type} uses most.'],
        ['Which type matches {type} best?', 'The type card below shows the type that fits best and the type sharing your vibe.'],
        ['What does the vibe name for {type} mean?', '{type} is TODAYLUCK’s own name for the {mbti} preference combination. It is easier to understand next to its matching types.'],
      ]
    ),
    me: p(
      'My Vibe — Compare my MBTI, friends’ view and today’s me | TODAYLUCK',
      'Compare your own check, what friends see in you and today’s you on one screen. Includes the 16-type guide and short quizzes.',
      ['my vibe', 'my MBTI', 'what friends see', 'today’s me', '16 type guide', 'personality compare'],
      'What can I see on the My Vibe page?',
      'My Vibe compares your own personality check, the answers friends gave about you and today’s vibe on one screen. Overlay the three on the axis graph, and move on to the 16-type guide, short quizzes and the 64-type rarity ladder.',
      [
        ['How do I get the “by friends” view?', 'Send an invite link from the Friends page. Friends answer questions about you and their answers stack up as your “by friends” vibe.'],
        ['What if I don’t have a type yet?', 'Start the 48-question precise check or choose your type directly in your profile.'],
        ['Today’s me is different from usual — is that okay?', 'Yes. Today’s vibe mixes the day’s mood and energy, so it can differ from your usual one.'],
      ]
    ),
    friends: p(
      'Invite Friends — See what friends see in you and your chemistry | TODAYLUCK',
      'Send an invite link, let friends answer questions about you and see what you share and where you differ on today’s question. Connect with friends and exchange today’s energy.',
      ['invite friends', 'what friends see', 'friend compatibility', 'today’s question', 'compare with friends', 'MBTI friends'],
      'How do I invite friends?',
      'On the Friends page, copy the invite link or send it with the share button; a friend answers 12 questions about you. As answers pile up, you see the average “by friends” type compared with your own. Once connected, you can see each other’s today’s energy and today’s question answers.',
      [
        ['What can friends see?', 'Friends see only your nickname, usual vibe, today’s vibe, today’s question answer and one natal element. Birthdays, diaries, moods and dreams are hidden.'],
        ['Can I disconnect a friend?', 'Yes. You can remove a connection from the friend list at any time.'],
        ['Do I need to sign in?', 'Google sign-in is needed to create an invite link and connect friends. Friends who come to answer can answer lightly.'],
      ]
    ),
    records: p(
      'Records — Your daily vibe, mood, dreams and tarot archive | TODAYLUCK',
      'A calendar of today’s vibe, mood, one-line notes, dreams, tarot spreads and AI readings by date. See the vibes you met and the badges you earned at a glance.',
      ['fortune records', 'mood journal', 'dream journal', 'tarot records', 'daily calendar', 'daily energy record', 'badges'],
      'What can I see on the Records page?',
      'Records is where your daily vibe, moods and notes, dreams, tarot spreads and AI readings come back together on a date calendar. You can also see the streak of days, the vibes you collected and the badges you earned.',
      [
        ['Do records disappear?', 'They are saved on this device and in your account. Signing in lets you continue on other devices, and you can export your data from My page at any time.'],
        ['Can other people see my records?', 'No. Records are only for you. Only the fixed items — nickname, today’s vibe, today’s question answer and similar — are shown to friends.'],
        ['Where do I see dreams and tarot again?', 'Tap a date to unfold that day’s dreams, spreads, mood and notes.'],
      ]
    ),
    mypage: p(
      'My Page — Daily routine dashboard and record settings | TODAYLUCK',
      'Check what you did and didn’t do today on the routine dashboard, and get recommendations for analyses you haven’t tried yet. Manage profile, language, reminder, data export and account deletion.',
      ['my page', 'daily routine', 'routine dashboard', 'fortune record settings', 'profile settings', 'export data', 'delete account'],
      'What can I do on My Page?',
      'My Page shows the daily routine dashboard for what you finished and what is left, and recommends analyses you haven’t tried — AI palm and face reading, saju elements, 64-type detail. Manage your profile (name, birthday, MBTI, work), language, daily reminder file, data export and account deletion here.',
      [
        ['How do the routine checks fill in?', 'Daily Vibe, one-card tarot, Fortune Cookie, Lucky Numbers or Frequency, and the fashion charm are checked from records actually saved today. Nothing is faked.'],
        ['Can I delete my account and records?', 'Yes. Account deletion on My Page removes records from this device and your account.'],
        ['Can I download my data?', 'Yes. “Export data” saves your records as a JSON file.'],
      ]
    ),
    charm: p(
      'Charm Workshop — Make today’s charm and save it as a wallpaper | TODAYLUCK',
      'Pick one of 16 digital charms — leave-work charm, no-read-receipt charm, rich charm and more — stamp it, save a 1080×1920 wallpaper or send it to a friend. You can also write your own charm.',
      ['charm', 'online charm', 'make a charm', 'today’s charm', 'charm wallpaper', 'digital charm', 'charm gift'],
      'What can I make in the Charm Workshop?',
      'The Charm Workshop is TODAYLUCK’s digital charm studio. Pick a charm for today’s worry or wish and finish it yourself. There are 16 charms across work, relationships, mind and money, with three recommended from today’s mood, weekday and work. Watch the brush write and the seal land, then save a 1080×1920 wallpaper or send it as a gift.',
      [
        ['How do I save a charm?', 'When the charm is finished, press “Save as wallpaper” to download a 1080×1920 PNG — ready for a phone wallpaper or story.'],
        ['Can I make a charm with my own words?', 'Yes. In “My own charm” write what you want to keep away or call in within 14 characters and the charm is written with it.'],
        ['Can I send a charm to a friend?', 'Yes. Press “Gift to a friend” on the finished charm to send an envelope link. The 1,000-won personalised gift package adds the recipient’s name and a cheer line.'],
        ['Do charms actually work?', 'They are digital content for fun and a little encouragement. We hope a charm gives your mind a small boost.'],
      ]
    ),
    charmItem: p(
      '{name} — {line} | TODAYLUCK',
      '{name} charm: {line} {use} Save it as a 1080×1920 wallpaper matched to today’s energy or send it to a friend.',
      ['{name}', 'charm', 'online charm', '{name} charm', 'today’s charm', 'digital charm', 'charm gift'],
      'What kind of charm is {name}?',
      '{name} is a digital charm from the TODAYLUCK Charm Workshop. {line} {use} Sign in for today’s recommendations, or find it in the shop as a 500-won daily charm or a 1,000-won personalised gift package.',
      [
        ['How do I use the {name} charm?', '{use}'],
        ['Which energy does {name} fit?', '{line} It is recommended in line with today’s elements and mood.'],
        ['Can I gift the {name} charm?', 'Yes. Send an envelope link from the finished charm, or use the 1,000-won personalised gift package to engrave a name and a cheer line.'],
      ]
    ),
    shop: p(
      'Today’s Fashion Charm Shop — 500-won daily, 1,000-won gift | TODAYLUCK',
      'Prepare a digital fashion charm matched to today’s energy (elements, weekday, mood, MBTI): a 500-won daily image or a 1,000-won personalised gift package with the recipient’s name and a cheer line.',
      ['fashion charm', 'today’s fashion charm', 'charm shop', 'charm gift', '500 won charm', '1000 won charm', 'digital charm shop', 'gift card', 'energy charm'],
      'What can I buy in Today’s Fashion Charm Shop?',
      'The shop offers a digital charm chosen for today’s elements, weekday, mood and MBTI in two forms. The 500-won “daily fashion charm” is one 1080×1920 image for wallpapers and stories. The 1,000-won “personalised energy charm + gift package” adds the recipient’s name, a cheer line engraved, a custom seal and a gift card draft with a link.',
      [
        ['Can I actually pay right now?', 'This is a beta preview while payments are being prepared. Pressing buy opens a confirmation with the product, price and payment-prep notice, plus a free sample preview and gift card draft. No money is charged.'],
        ['What is different between the 500 and 1,000-won charms?', 'The 500-won charm is one daily charm matched to today’s energy (high-resolution image to save or share). The 1,000-won package adds the recipient’s name and a cheer line engraved, a custom seal, a gift card and link, and keeping it.'],
        ['Where do the recipient’s name and cheer line go?', 'The recipient’s name goes into the engraved line under the charm art and the seal, and the cheer line is written alongside. You can check it in the preview for now.'],
        ['Which payment methods are being prepared?', 'Korean payment methods such as Toss Payments, KakaoPay and PortOne are being prepared. When payment opens, the same button will continue straight to checkout.'],
      ]
    ),
    table: p(
      'Five-Element Table — Today’s energy with friends and family | TODAYLUCK',
      'A group play for 2–6 people: join one table by QR, look at today’s elements together and fill what each other lacks. Each picks an animal and an element for chemistry and a shared line.',
      ['five element table', 'group play', 'chemistry with friends', 'QR table', 'five elements', 'party game'],
      'How do I play the Five-Element Table?',
      'The Five-Element Table is a group play where 2–6 people join the same table on their phones to look at today’s energy together. One person creates a table and gets a QR code and invite link; friends join, pick their animal and element, and see the elements that fill each other, their chemistry and a shared line. You can save the group photo card too.',
      [
        ['How many people can join?', 'From 2 to 6 people can sit at one table. You can start once people are seated.'],
        ['Do I need to sign in?', 'Creating a table needs sign-in; invited friends can join lightly through the link.'],
        ['How do I save the table result?', 'When the result appears, save it as a table card image or share it.'],
      ]
    ),
    quest: p(
      'Today’s 1-Minute Quest — A small mission to fill a lacking element | TODAYLUCK',
      'Try a small action within one minute that supports today’s lacking element. Filling the energy gives today’s vibe a kinder finish.',
      ['daily quest', '1 minute quest', 'fill elements', 'lacking element', 'daily mission', 'daily energy', 'habit routine'],
      'What is Today’s 1-Minute Quest?',
      'Today’s 1-Minute Quest is a daily mission content that suggests one small action for today’s lacking element — a glass of water, a one-minute walk or a deep breath. Fill today’s energy with something that takes a minute.',
      [
        ['How is the quest chosen?', 'It finds the element with the least energy in today’s distribution and suggests an action that supports it.'],
        ['What do I get from the quest?', 'Today’s energy fills up and is recorded, a nice one-per-day routine.'],
        ['Do I need to sign in?', 'No. It is free to try, and signing in keeps the records across devices.'],
      ]
    ),
    sky: p(
      'Energy Map — See your neighborhood’s anonymous energy | TODAYLUCK',
      'Look anonymously at the energies of people around you on a map and send energy orbs to cheer each other. Location is only approximate, never identifying.',
      ['energy map', 'local fortune', 'anonymous map', 'neighborhood energy', 'today’s energy', 'send energy'],
      'How do I view the energy map?',
      'The energy map anonymously gathers the vibes and elements of people using TODAYLUCK today and shows them on a neighborhood map. Your location and nickname are shown only within a fixed range and never identify you. Send an energy orb to a spot you feel drawn to and pass on a cheer.',
      [
        ['Is my location shown exactly?', 'No. It shows only an approximate district and never your exact location or identity. You can turn visibility off in My Page at any time.'],
        ['Can anyone recognize me?', 'Before connecting as friends, no one can identify you. Only friends see your nickname and today’s vibe.'],
        ['What are energy orbs?', 'A small cheer sent to someone on the map — an orb of today’s element. One per day.'],
      ]
    ),
    start: p(
      'Getting Started — TODAYLUCK onboarding guide | TODAYLUCK',
      'New here? Lightly fill in your nickname, birthday and personality type and get today’s plays matched to you. Three steps and you are ready.',
      ['get started', 'TODAYLUCK guide', 'onboarding', 'profile setup', 'start daily fortune', 'daily fortune guide'],
      'How do I start with TODAYLUCK?',
      'The start screen is a three-step onboarding that fills in your nickname, birthday, work and personality type one by one to prepare today’s plays for you. None of it is required — you can skip. With everything filled, saju elements, chemistry and today’s energy become more personal.',
      [
        ['Do I have to fill everything?', 'No. With just a nickname you can skip and still enjoy every play. Add a birthday and your zodiac animal, sign and saju elements fill in automatically.'],
        ['What is my birthday used for?', 'Only for saju elements, the yearly flow and animal/sign signals. Birthdays are never shown to friends.'],
        ['What if I don’t know my MBTI?', 'You can take the personality check right away — the 48-question precise check finds your vibe — or choose it later in your profile.'],
      ]
    ),
    meet: p(
      'Today’s Chemistry — Compare today’s energy and question answers with a friend | TODAYLUCK',
      'Compare today’s vibe with a friend’s today’s energy side by side and look at both answers to today’s question. Also suggests a topic to talk about today.',
      ['today’s chemistry', 'chemistry with a friend', 'compare today’s energy', 'today’s question', 'talk topic with a friend'],
      'How do I see today’s chemistry?',
      'Today’s Chemistry compares your today’s vibe, today’s energy and today’s question answers with a friend after you both pull today’s me. It shows how today’s vibes touch each other and suggests a topic worth sharing now.',
      [
        ['Which friend can I check with?', 'After pulling today’s vibe, send the invite link — your friend pulls today’s vibe too and you compare.'],
        ['What is today’s question?', 'A light question that changes every day. Compare today’s answers with a friend.'],
        ['Do I need to sign in?', 'Yes. Google sign-in is needed to exchange chemistry with a friend.'],
      ]
    ),
    invite: p(
      'Answer a Friend’s Questions — TODAYLUCK | TODAYLUCK',
      'Open a friend’s invite link and answer 12 questions; your answers reach them. Friends only see your nickname and answers — birthdays, diaries and dreams stay private.',
      ['answer invite', 'answer questions', 'what friends see', '12 questions', 'relationship', 'TODAYLUCK friends'],
      'How do I answer a friend’s invite?',
      'On the invite page you pick your nickname and your relationship to the friend, then answer 12 questions. When you send, the friend only receives today’s me, your nickname and your answers; personal records such as birthday, diary, mood and dreams stay private.',
      [
        ['Do I need to sign in to answer?', 'No. Open the invite link, pick a nickname and relationship and answer right away.'],
        ['Who sees my answers?', 'Only the friend who invited you. They are not shown to anyone else.'],
        ['Can I invite friends too?', 'Yes. Open TODAYLUCK, go to Friends and create and send your own invite link.'],
      ]
    ),
  },
};
