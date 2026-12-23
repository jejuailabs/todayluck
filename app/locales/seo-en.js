// Page guide content for every view. Pure data (no DOM) so api/share previews can import it too.
// p(title, description, keywords, heading, lead, faqs, guide) — guide is the mini guide: [[label, text], ...]
const p = (title, desc, keywords, heading, lead, faqs, guide = []) => ({ title, desc, keywords, heading, lead, faqs, guide });

export default {
  ui: {
    guideLabel: "About this page · FAQ",
    open: "Open",
    faqTitle: "Frequently asked questions",
    keywordsTitle: "Related keywords",
    siteName: "TODAYLUCK",
    brandLine: "Pull today’s you.",
    toPage: "Go to this page",
    guideTitle: "At a glance",
  },
  pages: {
    home: p(
      "TODAYLUCK — Daily fortune, AI palm & face reading, 64 MBTI types, saju elements, tarot, fortune cookie",
      "Pull today’s you, crack a fortune cookie, flip a tarot card, read your saju elements, try AI palm & face photo readings, climb the 64-type MBTI rarity ladder and make your own charm. A free daily fortune web app in Korean, English, Japanese and Chinese.",
      ["daily fortune","TODAYLUCK","free fortune telling","AI palm reading","AI face reading","64 MBTI types","saju elements","daily tarot","fortune cookie","fashion charm"],
      "What is TODAYLUCK?",
      "TODAYLUCK is a free daily fortune web app that pulls a slightly different you each day and fills your day with five small plays and deeper readings. Start with Daily Vibe, Frequency, Fortune Cookie, Tarot and Lucky Numbers, then go further with saju elements, yearly flow, work luck, chemistry, dream reading, AI palm & face photo readings, the 64-type MBTI rarity ladder, and the Charm Workshop. It works in Korean, English, Japanese and Simplified Chinese.",
      [
        ["Is TODAYLUCK free?", "Yes. Daily Vibe, Frequency, Fortune Cookie, the one-card daily tarot, Lucky Numbers, personality checks and saju elements are free without signing in. Sign in to keep records and the daily routine dashboard across devices and to use AI readings (3 a day), friend invites, today’s chemistry and palm & face photo readings."],
        ["What can I do here?", "Five daily plays (Daily Vibe, Frequency, Fortune Cookie, Tarot, Lucky Numbers), 12/48/72-question personality checks and the 64-type rarity ladder, saju elements, yearly flow, work luck, chemistry and dream reading, AI palm & face photo readings, a 16-charm workshop, plus the Five-Element Table, the 1-minute quest and the anonymous energy map."],
        ["Are palm and face photos stored?", "No. The photo is resized on the device you picked it on to a JPEG of at most 1024px and sent only for AI analysis. It is not stored on the server or on the device. Only the reading text (title, keywords, part-by-part notes, advice) stays in your account, and the photo preview disappears when you leave the screen."],
        ["Which languages are supported?", "Korean, English, Japanese and Simplified Chinese. Switch with the language picker at the top right or the ?l=en / ?l=ja / ?l=zh parameter in the address; labels and readings appear in the same language."],
        ["What changes when I sign in?", "Google sign-in opens the daily routine dashboard and keeps records, your 64-type detail and AI readings across devices. AI summaries (3 a day), friend invites, today’s chemistry and palm & face photo readings need sign-in. Without signing in, your records stay on this device."],
        ["Will I get the same result if I play again today?", "Yes. Daily Vibe, tarot, fortune cookie, lucky numbers and the element mix are set by today’s date and your profile, so the same day keeps the same result. When you sign in, one seed is kept in the account so every device agrees; a new date starts fresh."],
      ],
      [
        ["Five daily plays", "Daily Vibe, Frequency, Fortune Cookie, one-card Tarot and Lucky Numbers. Each result is set by today’s date and your profile (birth date, type), so playing again on the same day keeps it."],
        ["Deeper readings", "Saju elements, yearly flow and work luck are calculated from your birth date (and time); chemistry compares two people’s types and birth-day elements. Dream reading looks through 20 symbols."],
        ["Types and friends", "Find your usual vibe with 12/48/72-question checks and your detail rank on the 64-type rarity ladder. Send an invite link to receive how friends see you and compare it with your own result."],
        ["AI readings and privacy", "AI summaries are free up to 3 a day after sign-in, for 2–3 card tarot, saju, dreams, palm and face. Palm and face photos are shrunk on your device to at most 1024px and sent only for analysis — never stored."],
      ]
    ),
    draw: p(
      "Daily Vibe — Pull today’s you | TODAYLUCK",
      "Pull the lever and print today’s vibe: a one-day personality mixed from your usual MBTI, today’s mood and the day’s elements. Save the result as an image or short video and share it.",
      ["daily vibe","today’s me","pull today’s you","daily MBTI","today’s mood","today’s fortune","TODAYLUCK"],
      "What is Daily Vibe and how do I pull it?",
      "Daily Vibe is TODAYLUCK’s signature play: pull the handle of a 3D machine and today’s ticket comes out. You see how today’s vibe differs from your usual one (16 types), today’s theme and one small thing to try, star ratings for love, work, money and body, and the tarot card that fits the day. Save the result as an image or a short video and share it with friends.",
      [
        ["How do I pull Daily Vibe?", "On the home or #draw screen, pull the handle all the way down or press the pull button. The vibe for today is fixed, and pressing again the same day keeps the same result."],
        ["Is it normal that today’s type differs from my MBTI?", "Yes. Today’s you is a one-day-only blend of your usual type with the day’s mood, elements, star sign, moon and tarot. Your own result and your friends’ view of you are compared separately on the “My Vibe” page."],
        ["Can I save or share the result?", "Yes. Save the result card as an image, or on a phone save and share it as a short video. If video saving is not supported on your device, use the image and link share instead."],
        ["Can I see why I got this result?", "Open “Why this result?” under the card to see how your animal, moon, star sign and today’s tarot were mixed, and a bar chart comparing your usual four axes with today’s. Adding your birth date makes the animal and star sign accurate."],
        ["Can I compare with a friend’s answers?", "Yes. Invite a friend to answer questions about you and see the comparison graph and matching types on “My Vibe” and “Friends”. You can also share today’s Vibe card directly to open today’s chemistry."],
      ],
      [
        ["How it is pulled", "Pull the 3D machine handle down and today’s ticket comes out. The result is set by today’s date and your profile, so pulling again on the same day gives the same ticket."],
        ["Reading the result", "See whether today’s vibe matches your usual type, today’s theme and one-line reading, one thing to try and star ratings for love, work, money and body. “Why this result?” shows how animal, moon, star sign and tarot were blended."],
        ["Saving and sharing", "Save the card as an image or a short video and share it. Inviting friends lets you compare it with how they see you."],
      ]
    ),
    frequency: p(
      "Frequency — Tune today with animal, sign, job, mood and tarot | TODAYLUCK",
      "Switch on five signals (zodiac animal, star sign, what you do, today’s mood, tarot), turn the dial and tune into today’s frequency. The more signals light up, the clearer the reading.",
      ["today’s frequency","daily energy","radio play","zodiac animal","star sign","today’s mood","daily tarot"],
      "How do I play Frequency?",
      "Frequency tunes in to today’s you with five signals — your animal, star sign, what you do, today’s mood and tarot — like turning a radio dial. Signals you already know (animal and star sign from your birth date, tarot from today’s card) fill in automatically; tap the others to choose. When all five are on and you turn the dial, you get today’s frequency and theme, a comparison of your usual and today’s four axes, and the five-element energy mix.",
      [
        ["How do the signals fill in?", "With a birth date saved, your animal and star sign fill in automatically. Choose what you do and today’s mood by tapping, and today’s tarot card fills in the tarot signal. Signals you choose are remembered."],
        ["How do I change a signal?", "Tap a signal you chose by hand again to change it. Animal and star sign from your birth date change when you edit your birth date in your profile. The dial button opens only when all five signals are on."],
        ["How are the five signals related to the frequency?", "Each signal you switch on turns the dial further. When all five are on, today’s frequency is complete and the result can be saved as an image or shared."],
        ["What if I do not switch on all five signals?", "The dial button opens only when all five signals are on. Tap an empty signal to pick it; adding your birth date fills in the animal and star sign for you."],
        ["Where is the frequency result saved?", "It stays in today’s record and can be reopened on the Records page. You can also save it as an image or share it. Sign in to keep it across devices."],
      ],
      [
        ["Five signals", "Animal, star sign, what you do, today’s mood and today’s tarot. All five must be on to turn the dial. Known signals fill in automatically; tap the others to choose."],
        ["Reading the result", "When the dial stops you see today’s theme and how each signal acted, your usual vs. today’s four axes, and the five-element energy mix with the strongest and the lacking element."],
        ["Signals you choose are saved", "What you do, your mood, animal and star sign chosen by hand are saved to your profile or today’s record and also feed saju and charm recommendations."],
      ]
    ),
    cookie: p(
      "Fortune Cookie — Crack it for today’s line | TODAYLUCK",
      "Pull a crisp online fortune cookie apart and read the line for today. Save the message as an image card and share it with friends. Free.",
      ["fortune cookie","online fortune cookie","today’s message","daily quote","free fortune cookie","daily fortune"],
      "How do I crack today’s Fortune Cookie?",
      "Today’s Fortune Cookie is a free play where you crack an online cookie and pull out one line for today. Grab the cookie and pull it sideways; it splits open and today’s message appears. If you like it, save it as an image card or share it with a friend.",
      [
        ["How many times can I crack it in a day?", "Today’s Fortune Cookie is set once a day. Once cracked, the same message stays for the rest of the day."],
        ["I cracked it by mistake — can I draw again?", "Today’s message lasts for the day. Come back the next day to crack a new fortune cookie."],
        ["Can I share the result?", "Yes. Use the image save or share button on the result screen to send today’s line to a friend."],
        ["How is the message chosen?", "One of 30 lines is picked from today’s date and your profile. Read it lightly, just for fun."],
        ["How many messages are there?", "There is a pool of 30 lines, and one is chosen by the date and your profile. The same day shows the same line; a new date can bring a new line."],
      ],
      [
        ["Once a day", "Grab the cookie and pull it sideways; it splits and today’s line comes out. It is set once a day, so the same day keeps the same line."],
        ["How the line is chosen", "One of 30 lines is chosen from today’s date and your profile. Read it lightly, just for fun."],
      ]
    ),
    tarot: p(
      "Daily Tarot — Draw one card for today | TODAYLUCK",
      "Flip one card that draws you and read today’s tarot message: a keyword, the day’s message and five angles — story, love, work, watch out, try today. Save it as an image or share it. Two- and three-card spreads are also available.",
      ["daily tarot","one card tarot","tarot card of the day","draw tarot","tarot meaning","today’s fortune"],
      "How do I read the one-card daily tarot?",
      "Today’s Tarot is TODAYLUCK’s daily tarot: pick one card that draws you from the 22 Major Arcana and turn it over. You get the card name, a one-line keyword and today’s message, then five angles — the story, love, work, what to watch out for and one thing to try today. You can go on to two- and three-card spreads.",
      [
        ["How many tarot cards can I draw a day?", "The one-card daily tarot is one card a day. Once drawn, the same card stays for the day, and a new date lets you draw again. In two- and three-card spreads, changing the topic lets you draw new cards on the same day."],
        ["How many cards are in the deck? Are there reversed cards?", "The tarot uses the 22 Major Arcana (0 The Fool to XXI The World). For now every card is read upright; reversed cards are not used. Read the single message the card offers."],
        ["What is the difference between 1, 2 and 3 cards?", "One card gives one message for today. Two cards read “Me, now” and “The card’s advice” — where you are and where to look. Three cards read “Flow so far, Now, Next step”. For 2 and 3 cards you choose a topic (Today’s me, Love, Work) and pick the cards yourself."],
        ["What makes a good tarot question?", "Open questions work best: “What attitude do I need today?”, “What am I missing in this project?” Yes-or-no questions like “Will it work out?” push the card’s many meanings to one side. Use the cards as a mirror for how you feel now rather than a firm prediction."],
        ["How does the AI summary work?", "After signing in, press “AI summary” under a 2- or 3-card spread. Claude weaves together the cards, their positions, the topic and today’s vibe into one short piece. It is free up to 3 times a day together with saju, dreams, palm and face, and the reading is saved to your records. The one-card tarot has no AI button."],
        ["Can I save or revisit a tarot result?", "Yes. Save the result as an image or share it with a friend. Drawn cards, spreads and AI readings stay in your Records page by date. Sign in to keep them across devices."],
      ],
      [
        ["One card — today’s line", "One card a day from the 22 Major Arcana. The same card stays for the day, and you get its symbol plus one small thing to try today."],
        ["Two and three cards — reading the flow", "Two cards read “Me, now” and “The card’s advice”; three read “Flow so far, Now, Next step”. Choose a topic (Today’s me, Love, Work) for topic-specific notes; the same topic keeps its cards for the day."],
        ["Upright only", "For now TODAYLUCK draws all 22 cards upright and does not use reversed cards. Focus on the one message the card gives."],
        ["Asking a good question", "Ask an open question about what you can do, like “What attitude do I need today?” rather than “Will it work out?”."],
        ["AI summary", "On 2- and 3-card spreads, sign in and press AI summary up to 3 times a day. It reads the cards, positions and topic together as one story. The one card comes with its written reading only."],
      ]
    ),
    "spread2": p(
      "Two-card Tarot Spread — Now and next | TODAYLUCK",
      "Draw two cards and read them as “Me, now” and “The card’s advice”. Choose a topic — Today’s me, Love or Work — and see each position, the reading together and an optional AI summary.",
      ["two card tarot","tarot spread","2 card tarot","tarot layout","daily tarot","relationship tarot"],
      "What kind of question suits a two-card spread?",
      "The two-card spread lays two cards in two places — “Me, now” and “The card’s advice”. Pick a topic (Today’s me, Love, Work), choose two cards that draw you from the 22 fanned out, and see each position, a reading together and an optional AI summary.",
      [
        ["How is a two-card spread different from one card?", "One card gives a single message briefly; two cards split it into “Me, now” and “The card’s advice” to show where you stand and which way to look. When one worry is clear, two cards give a more specific answer."],
        ["How do I pick the topic?", "Use the topic buttons under the cards: Today’s me, Love or Work. The card notes and companion line change with the topic, and the same topic keeps its cards for the day."],
        ["How do I draw the cards?", "After the shuffle, tap two cards from the 22 fanned out. The cards fly in order to “Me, now” then “The card’s advice” and turn over; when both are open, the result appears."],
        ["Do I need to sign in? Is it paid?", "Spreads can be viewed free without signing in. Google sign-in lets you keep them in records and use the AI summary. Both 2- and 3-card spreads are currently open for free."],
        ["What does the AI summary use?", "It weaves the two cards, each position, the chosen topic and today’s vibe into one piece about how the cards affect each other. Free up to 3 times a day after sign-in, and saved to records."],
        ["Can I save or share the result?", "Share the result with a friend, and the drawn cards and notes are saved in Records by date and topic. Sign in to keep them across devices."],
      ],
      [
        ["Two places: Me, now · The card’s advice", "The first card is the heart and situation you stand in now; the second is the advice to take along. Read them apart, then read them together for the flow."],
        ["Three topics — Today’s me · Love · Work", "Tapping a topic changes the card notes to fit today, love or work. The same topic keeps the same cards for the day; changing the topic lets you draw anew."],
        ["Free for now", "The 2- and 3-card spreads and the AI summary (sign-in, 3 a day) are currently free. Records stay on the Records page by date."],
      ]
    ),
    "spread3": p(
      "Three-card Tarot Spread — Past, present, next | TODAYLUCK",
      "Read the flow so far, now and the next step with three tarot cards. Topic-based readings for each position, a reading together, an AI summary and saving to records are included.",
      ["three card tarot","tarot spread","3 card tarot","past present future tarot","tarot layout","daily tarot"],
      "How do I read a three-card spread?",
      "The three-card spread is the most widely used lay: three cards in “Flow so far”, “Now” and “Next step”. Pick a topic (Today’s me, Love, Work), choose three cards and see each position, a reading together and an AI summary.",
      [
        ["What do the three positions mean?", "In the order you pick them, the cards land in “Flow so far → Now → Next step”. Each position is labelled on the result screen, and the last card tells you one thing to try today."],
        ["Should I choose two cards or three?", "For a short look at where you stand and where to look, choose two. To see how things began, where they are and where they are heading, choose three. Three fits longer-standing worries."],
        ["Can I change the cards?", "A spread you drew is kept as today’s record. If you have another worry, change the topic and draw anew. The same topic keeps its cards for the day."],
        ["Is there an AI summary?", "Yes. After sign-in, press “AI summary” under the result and Claude weaves the three cards, their positions, the topic and today’s vibe into one piece about how they affect each other. Free up to 3 times a day, saved to records."],
        ["How do I save or share it?", "Share the result with a friend; the cards, notes and AI reading are saved in Records by date and topic. Sign in to keep them across devices."],
        ["I don’t like the result — can I draw again?", "The same topic keeps its cards for the day. Try another topic or come back the next day. Start with one “watch out” and one “try today” from the cards."],
      ],
      [
        ["Three places: Flow so far · Now · Next step", "The first card is the flow that led here, the middle is now, and the last is the next step. Read in sequence to see where the worry came from and where it points."],
        ["The last card’s advice", "Under the result, “Reading together” shows the flow from first to last card, what to watch out for and one thing to try from the last card."],
        ["Topic and cards stay for the day", "The same topic keeps its cards for the day; change the topic (Today’s me, Love, Work) to draw anew. Records pile up by date on the Records page."],
      ]
    ),
    numbers: p(
      "Lucky Numbers — Six numbers for today | TODAYLUCK",
      "Draw six lucky numbers from 1 to 45, matched to today’s elements. The numbers are set once a day and can be saved as an image or shared.",
      ["lucky numbers","lucky number 6","number draw","today’s numbers","lucky digits","daily fortune"],
      "How are today’s lucky numbers chosen?",
      "Today’s Lucky Numbers are six numbers drawn by TODAYLUCK’s own rule from today’s element mix, the date and your profile. They are not random — they are set with today’s energy. See them together on the board, save as an image or share with a friend.",
      [
        ["How many numbers, and in what range?", "Six different numbers from 1 to 45, in ascending order. They are set from today’s element mix and the date, and the same day keeps the same numbers."],
        ["Can I use them as lottery numbers?", "They are for fun. The range matches the lottery (1–45), but they neither predict nor guarantee a win — enjoy them lightly."],
        ["Can I change the numbers?", "Today’s lucky numbers stay for the day. Come back the next day for a new set."],
        ["What are the numbers based on?", "Today’s five-element energy mix (strongest and lacking elements), the date and your profile are blended to pick six of 1–45. The same input gives the same numbers on any device."],
        ["Can I save or share the numbers?", "Yes. Save the result as an image or share it with a friend from the result screen. Today’s numbers also stay on the Records page."],
      ],
      [
        ["Six of 1–45", "Six different numbers from 1 to 45 in ascending order, set from today’s element mix and the date. The same day keeps the same numbers."],
        ["Fixed for the day", "Set once a day; checking again gives the same numbers. A new date brings new numbers."],
        ["Just for fun", "These numbers do not predict or guarantee lottery wins. Enjoy them lightly."],
      ]
    ),
    "report/saju": p(
      "Saju Elements — Read your five elements from your birthday | TODAYLUCK",
      "Build the pillars of your saju from birth date and time, and see which of the five elements — wood, fire, earth, metal, water — are strong or lacking on a bar chart, with tips and an AI reading.",
      ["saju elements","five elements","my saju","four pillars","birth date saju","lacking element","day master"],
      "How are saju elements calculated, and what do they show?",
      "Saju elements build the four pillars of your birth chart (year, month, day, hour) from your birth date and time, and show how much of each of the five elements — wood, fire, earth, metal and water — you carry. You see the element of your day master (the stem that stands for you), the most and least abundant elements, small everyday tips to fill the lacking one, and an optional AI saju reading.",
      [
        ["What if I don’t know my birth time?", "No problem. With the birth date alone you can see the element mix from the three pillars of year, month and day (six characters). Add your birth time in your profile to include the hour pillar and get all eight."],
        ["How is the chart calculated? Is it the same as a manseryeok?", "The year pillar turns at the start of spring (the sun at 315° ecliptic longitude), and each month is divided by the 24 solar terms. The day pillar counts days in the 60-cycle, and the hour pillar uses two-hour blocks. It follows the same broad framework as a standard manseryeok, but it does not correct for true solar time by longitude of birth."],
        ["Where is my birth date stored?", "Your birth date and time are stored only on your device and in your account. What friends can see (nickname, usual vibe, today’s vibe, today’s answer and one element of your birth day) does not include your birth date."],
        ["What do I do about a lacking element?", "You get a colour and an action tip for the lacking element: wood — look at green or learn something new; fire — get sunlight, laugh out loud; earth — a warm meal, tidy up; metal — finish one thing and clear it away; water — drink water, go to bed early. The 1-minute quest offers a one-minute action for today’s lacking element."],
        ["Is having a lot of one element bad?", "More or less is neither good nor bad. An abundant element is your natural tendency and the direction of your energy; a small one is an area that feels easier once topped up. Knowing the generating cycle (wood→fire→earth→metal→water→wood) and the controlling cycle (wood–earth, earth–water, water–fire, fire–metal, metal–wood) helps you see why that element is offered."],
        ["Is there an AI saju reading?", "Yes. After signing in, press “AI summary” to have Claude write a short piece from your day-master element, the count of each element and today’s vibe. Free up to 3 times a day, and the reading is saved in that day’s record."],
      ],
      [
        ["Four pillars, eight characters", "Year, month, day and hour of birth each open into a heavenly stem and an earthly branch — eight characters. The year turns at the start of spring and the month at each solar term (the sun’s position)."],
        ["Solar terms and time zone", "Solar terms are calculated from the sun’s position, and the time zone of your birthplace plus Korea’s daylight saving are reflected. Without a birth time, only the three pillars of year, month and day are used."],
        ["Generating and controlling cycles", "Wood feeds fire, fire feeds earth, earth feeds metal, metal feeds water, water feeds wood (generating). Wood controls earth, earth controls water, water controls fire, fire controls metal, metal controls wood (controlling). Let the abundant element flow and top up the lacking one."],
        ["Filling the lacking element", "The chart names your least abundant element and suggests a small action — look at green, get sunlight, a warm meal, finish one thing, drink water. You can also try it right away in the 1-minute quest."],
      ]
    ),
    "report/job": p(
      "Career & Strengths — Work direction from MBTI and elements | TODAYLUCK",
      "Read the direction of your work from your saju day element and what you do. See today’s work luck, the relation between you and your work, the four work stars, your noble animal and seven-day flow.",
      ["career strengths","MBTI career","work style","aptitude test","career direction","work fortune"],
      "What does the work & aptitude report show?",
      "The work report compares your day-master element from saju with the “what you do” you chose in your profile. It shows today’s work luck and star rating, the relation between you and your work (same energy, I nurture it, I shape it, it trains me, it grows me), your noble animal and hours, a seven-day work flow, and the four work stars found in your chart.",
      [
        ["What information do I need?", "Your birth date (and birth time) and what you do in your profile. You can set them in the start guide or profile; birth time is optional. If either is missing, the page tells you how to get ready."],
        ["Does the work report use MBTI?", "Right now the work & aptitude report uses your saju day-master element and what you do, not MBTI. Your MBTI type is used on My Vibe, chemistry and the 64-type rarity ladder."],
        ["What do the five work-luck themes mean?", "Together — a day of the same energy, faster side by side than alone. Expression — your energy flows out; show your thoughts. Results — gather what is within reach; finish rather than start. Responsibility — standards and promises hone you. Learning — energy comes in; listen and read."],
        ["What are the noble, study, movement and charm stars?", "Four traditional stars that are said to help your work. The noble star brings someone who reaches out when you are stuck; the study star is talent for writing, organising and exams; the movement star finds chances in moving, changing work; the charm star draws people’s eyes and goodwill."],
        ["Can I decide my career path from this report?", "No. It is a fun reference for self-understanding. For real career decisions, weigh actual experience, what you enjoy and advice from people around you."],
        ["Is there an AI reading for this report?", "There is no AI button on the work report for now. AI summaries are available for saju elements, dream reading, 2- and 3-card tarot and AI palm & face readings."],
      ],
      [
        ["What you do × your element", "Each of the 12 kinds of work in your profile (student, teacher, developer, sales, office, care and more) is linked by tradition to one element. The relation between that element and your day-master element tells you what role work plays for you."],
        ["Today’s work luck and the 7-day flow", "Today’s day element is compared with yours to name one of five themes — together, expression, results, responsibility, learning — and the same method shows the next seven days."],
        ["The four work stars", "The chart checks for four traditionally helpful stars — noble, study, movement, charm. With a noble star you also get your noble animal and good hours."],
      ]
    ),
    "report/compat": p(
      "Chemistry — Two people’s MBTI and elements | TODAYLUCK",
      "Enter two people’s MBTI types and birth dates to see a chemistry score, what clicks and what to watch for. Read it for fun with friends, partners and family.",
      ["chemistry","MBTI compatibility","five element compatibility","couple compatibility","chemistry test","friend compatibility"],
      "How is compatibility calculated?",
      "Compatibility compares how alike two people’s four vibe axes are (16 types) and how their birth-day elements relate, turning both into a chemistry score from 1 to 100. With the score you get what you share, where you differ, the mood your elements make together and a topic to talk about today.",
      [
        ["Do I need both birth dates?", "No. Choosing the other person’s type alone gives a reading from the MBTI axes. Adding their birth date brings in the relation between your day elements; your own birth date is used automatically if it is in your profile."],
        ["How is the score worked out?", "Three parts: how similar and aligned your four axes are (30%), the relation between your day elements (35%) and how many axes point the same way (35%), combined into a score of 1–99. Swapping the two people gives the same score."],
        ["Can I check friends and family, not just partners?", "Yes. Partners, friends, co-workers, family — any relationship can compare types and birth-day elements. The other person’s birth date is used only on this screen and not stored, so feel free to enter it."],
        ["Does a low score mean we are not a match?", "No. The score is a just-for-fun indicator; a low score can be a hint for understanding your differences. The “where you differ” notes and the talk topic often make conversation easier."],
        ["What does the result show?", "A chemistry score out of 100, a line about your elements, a graph overlaying your four axes, what you share and where you differ, and a topic to talk about today."],
        ["Can I see today’s chemistry with a friend?", "Yes. On Today’s Chemistry you compare today’s Vibe and today’s question answers side by side with a friend. Pull today’s Vibe first and send an invite link; Google sign-in is needed for the two of you to exchange it."],
      ],
      [
        ["Three parts of the score", "Whether the four axes point the same way (30%), the relation of your birth-day elements (35%) and how many axes align (35%). If one birth date is empty, the rest is scored against a base of 60."],
        ["When elements meet", "Same day element — “you understand each other without words”; one feeds the other (generating) — “lifts you up” (92); they control each other (controlling) — “sparks each other” (58). Controlling is not bad; it is a tension that can be fun."],
        ["Any relationship", "Your own type fills in from your profile; choose the other’s type. Partners, friends, family and co-workers all work, and the other’s birth date is never stored."],
        ["Something to talk about", "Depending on the score and similarity, one topic is suggested, like “the last time you laughed hardest” or “what I want you to do when I’m having a hard time”."],
      ]
    ),
    "report/year": p(
      "Twelve Months — Monthly elements and flow for the year | TODAYLUCK",
      "See the monthly element flow for this year, last year and next year across twelve months from your birth date. Each month shows its energy and what fits it.",
      ["yearly fortune","monthly fortune","new year fortune","monthly elements","yearly flow","saju months"],
      "How do I read the yearly flow?",
      "The yearly flow sets your day-master element from your birth date, then calculates for each of the 12 months how that month’s pillar (the month’s energy, divided by solar terms) relates to your element. Switch between last year, this year and next year to compare each month’s energy and what fits it.",
      [
        ["Why do I need my birth date?", "Each month’s reading comes from how its pillar relates to the day-master element of the day you were born. The page needs a birth date in your profile; without one it asks you to add it first."],
        ["How can I use the monthly reading?", "Use the month’s element and suggested action to set a light plan or habit: finish a postponed task in a “gathering” month, pick one book or class in a “learning” month."],
        ["Can I see other years?", "Yes. Use the year selector to compare last year, this year and next year month by month. When the year turns, the new year opens by default."],
        ["How is it different from saju elements?", "Saju elements show the element mix of the eight characters you were born with; the yearly flow lays the 12 monthly pillars of a year over that to show which month brings what."],
        ["You said months change at solar terms, not on the 1st?", "In saju a month turns at a solar term (the 24 terms such as Ipchun, Gyeongchip and Cheongmyeong), not on the lunar first day. TODAYLUCK calculates solar terms from the sun’s position and sets the month pillars accordingly."],
        ["Is there an AI reading for the yearly flow?", "There is no AI button on the yearly flow for now. Read the monthly energy and action hints, and try the AI summary on the saju elements page for a deeper read."],
      ],
      [
        ["Twelve months by solar terms", "In saju a month turns at a solar term, not on the 1st. The 12 monthly pillars are read through their relation to your day-master element (together, expression, gathering, resolve, learning)."],
        ["Three years side by side", "Pick last year, this year or next year, and the current month is outlined. Each of the 12 month cards shows its pillar and a one-line reading."],
        ["Using it lightly", "Set one action per month — “a month to tidy and gather”, “a month to learn” — and place it lightly on your calendar or habits."],
      ]
    ),
    "report/palm": p(
      "AI Palm Reading — Read your palm from a photo | TODAYLUCK",
      "Upload one photo of your palm and AI reads the life, head and heart lines and writes a title, keywords, line-by-line notes and one piece of advice for today. The photo is not stored.",
      ["AI palm reading","palm reading","palm photo","palm lines","life line","head line","heart line","AI palm test"],
      "How do I use the AI palm reading?",
      "Upload a photo where your palm is clearly visible, and the AI reads the lines it can actually see (life line, head line, heart line, fate line and so on) to write a title, three keywords, notes on each line and one piece of advice for today. The photo is resized on your device to at most 1024px, used only for the analysis and never stored.",
      [
        ["What photo works best?", "Take it in good light with the whole palm filling the frame, fingers relaxed and the camera steady. Avoid shadows, strong backlight, rings and watches covering the lines. If the photo is too dark, blurry or covered, the AI does not make up a reading — it tells you what it could not see and asks for another shot."],
        ["Is the palm photo stored?", "No. The photo is resized on the device you picked it on to a JPEG of at most 1024px and sent only for the analysis; it is not stored on the server or device. Only the reading text and keywords are saved to your account, and the preview disappears when you leave the screen."],
        ["How accurate is it? What does it tell me?", "It is a fun content for self-reflection. The result has a title, three keywords, three to four lines with what the photo shows (length, curve, depth, breaks) and a playful reading, a two-to-three paragraph summary and one thing to try today. Do not take it as a prediction of lifespan, illness, accidents, pregnancy, money or exams."],
        ["Do I need to sign in? Is it free?", "Photo readings are free after Google sign-in and count toward the 3 AI readings a day. If the AI asks for a retake because the photo was unclear, that call may also count as one of the three, so pick a bright, sharp photo."],
        ["Does it tell me the person’s gender, age or health?", "No. The AI only describes the shape and features of the lines visible in the photo. It does not guess or state gender, age, ethnicity, health or identity, and ignores any text in the image as an instruction."],
        ["Can I get a palm reading without a photo?", "Yes. Open “Pick palm shapes yourself” and choose the shape of your heart, head, life and fate lines one by one for an instant just-for-fun reading. You can get a feel for it before taking a photo."],
      ],
      [
        ["Reading the lines", "Life line — the curve wrapping the thumb (vitality and rhythm); head line — the line across the palm (how you think and judge); heart line — the line under the fingers (feelings and how you show them); fate line — the line rising from the wrist toward the middle (work and direction). The AI reads only the lines it can really see, noting length, curve, depth and breaks."],
        ["Photo tips", "In good light, palm (not back of hand) filling the frame, fingers relaxed, camera steady. Keep shadows, strong backlight, rings and watches off the lines."],
        ["We never store the photo", "The photo is shrunk on your device to a JPEG of at most 1024px and sent only for analysis — never kept on the server or device. Only the reading text stays in your account; the preview is gone when you leave."],
        ["Sign-in and 3 a day", "Photo readings need Google sign-in. AI readings (saju, dreams, 2–3 card tarot, palm and face) share a free limit of 3 a day, and a retake request can count as one call."],
        ["Without a photo", "Open “Pick palm shapes yourself” below the upload box to choose heart, head, life and fate line shapes for a fun reading."],
      ]
    ),
    "report/face": p(
      "AI Face Reading — Read your face from a photo | TODAYLUCK",
      "Upload a front-face photo and AI reads the forehead, eyes, nose, mouth and overall impression into a title, keywords, part-by-part notes and one advice for today. The photo is not stored.",
      ["AI face reading","face reading","face photo","forehead eyes nose mouth","face test","AI face analysis"],
      "How do I use the AI face reading?",
      "Upload a front-facing face photo, and the AI reads the forehead, eyes, nose, mouth and overall impression it can actually see to write a title, three keywords, notes on each feature and one piece of advice for today. The photo is resized on your device to at most 1024px, used only for the analysis and never stored.",
      [
        ["What photo is good for a face reading?", "A sharp, front-facing photo taken in good light. If the face is dark or blurry, or a hat, mask or hair hides the forehead, eyes, nose or mouth, the AI tells you what it could not see and asks for another shot."],
        ["Is the face photo stored?", "No. The photo is resized on the device you picked it on to a JPEG of at most 1024px and sent only for analysis; it is not stored on the server or device. Only the reading text and keywords are saved to your account."],
        ["What does it read?", "Shapes, proportions and expressions of the features actually visible — forehead, eyes, nose, mouth and overall impression — explained as a playful face reading. It does not guess gender, age, ethnicity, health or identity, and ignores any text in the photo."],
        ["Can I get a reading without uploading a photo?", "Yes. Open “Pick face shapes yourself” and choose forehead, eye, nose and mouth shapes one by one for a fun face reading before using a photo."],
        ["Do I need to sign in? Is it free?", "Photo readings are free after Google sign-in and share the 3-a-day AI limit. A retake request can also count as one call, so choose a bright, clear photo."],
        ["How accurate is the AI face reading?", "It is a fun content for self-reflection. Do not use it as a prediction of lifespan, illness, accidents, pregnancy, money or exams, or as medical or financial advice."],
      ],
      [
        ["Reading the features", "Forehead (thinking and early fortune), eyes (expression and direction of the heart), nose (centre and drive), mouth (relationships and expression), overall impression (mood). The AI picks three to four visible features and reads their shape, proportion and expression."],
        ["Photo tips", "Face the camera in good light with a sharp face filling the frame. Keep hats, sunglasses, masks and hair from covering the forehead, eyes, nose and mouth."],
        ["We never store the photo", "The photo is shrunk on your device to a JPEG of at most 1024px and sent only for analysis. Only the reading text stays in your account; the preview is gone when you leave the screen."],
        ["Limits and fun only", "A face reading is traditional face lore told for fun. It does not guess gender, age, ethnicity, health or identity, and is not a basis for serious decisions."],
      ]
    ),
    "report/dream": p(
      "Dream Reading — Symbols in last night’s dream with AI | TODAYLUCK",
      "Write down last night’s dream or pick what appeared in it to see symbol readings. Your dreams stay private in your account, and AI can write a combined dream reading.",
      ["dream reading","dream meaning","dream symbols","AI dream reading","last night’s dream","dream journal"],
      "How do I read a dream?",
      "Write what you saw in last night’s dream or pick the things that appeared, and you get what the symbol means and a way to hold your mind today. Dreams are kept in your own records by date, and after signing in the AI writes a summary just for that dream.",
      [
        ["What if I don’t recognise any symbol?", "Write a sentence about the dream and it finds the symbols it knows among what appeared. Even if none match, you can pick from the list below."],
        ["Who can see my dream records?", "Only you. They are stored on your device and in your account and are not shared with friends."],
        ["How does the AI dream reading work?", "After sign-in, write the dream and press “AI summary” for a piece written for that dream — free up to 3 times a day. If the dream suggests real distress or danger, it skips the reading and gently suggests talking to someone you trust or a helpline."],
        ["Can I trust a dream reading?", "It reads traditional symbols for fun. Do not use it as the basis for important decisions."],
        ["How many dream records are kept?", "Up to 12 dreams is kept per day in your date-by-date record. Open the Dreams tab on Records to read them again and delete them one by one."],
      ],
      [
        ["Write it or pick symbols", "Write your dream in up to 400 characters and it finds among 20 symbols the ones that appeared and explains them. If none fit, pick from the list yourself."],
        ["Private to you", "Dreams are stored only on your device and in your account and are never shown to friends. Revisit or delete them on the Records page."],
        ["AI dream reading", "After sign-in, the AI summary writes a piece from your dream (3 a day). If the dream suggests real danger, it offers a person to talk to or a helpline instead of a reading."],
      ]
    ),
    'report/full': p(
      'AI Full Reading Report — saju, 64-type, palm, face and records in one | TODAYLUCK',
      'One AI report weaving your element chart, this year’s twelve-month flow, your 64-type profile, AI palm and face readings and recent tarot and daily records together. Read chapter one free first.',
      ['AI report', 'full reading report', 'personal reading report', 'saju and 64 type', 'palm face report', 'TODAYLUCK report'],
      'What is the AI Full Reading Report?',
      'The AI Full Reading Report binds what you have recorded into one volume. It reads your element chart and 64-type profile, the rest of this year’s twelve months, your AI palm and face readings and the patterns in your recent tarot and daily records, then closes with a 30-day plan. Anything still missing shows a link to go and measure it.',
      [
        ['Can I publish it right now?', 'The full report is on its way. For now you can read the contents and a chapter-one preview.'],
        ['What goes into the report?', 'Your element chart, twelve-month flow, MBTI 64-type and detail traits, saved AI palm and face reading text, and the last 30 days of tarot and daily records. Anything missing is marked as not measured with a link.'],
        ['Is my personal data safe?', 'Your name and raw birth date are never sent to the AI. Only symbolic data such as elements, type and cards is used, and the result is kept for this visit only.'],
      ]
    ),
    rarity: p(
      "MBTI 64-Type Rarity Ranking — Detail traits and the full ladder | TODAYLUCK",
      "Add two detail axes — A/O (confident judgement · careful review) and H/C (open social · reserved distance) — to the 16 MBTI types for 64 types. Measure your detail type and find your rank in the full 64-type rarity ladder.",
      ["MBTI 64 types","64 type rarity","rarest MBTI","MBTI ranking","MBTI detail type","personality type ladder","MBTI test"],
      "What is the 64-type MBTI rarity ladder?",
      "The 64-type rarity ladder adds two detail axes to TODAYLUCK’s 16 types to make 64, and ranks how rare each one is from 1 to 64. Six questions measure your detail type (for example ENFP-A-H); then you see your rank and the four variations within your 16 type.",
      [
        ["How are the 64 types split?", "Your 16 type is combined with two axes: A (confident judgement) / O (careful review), and H (open, expressive) / C (reserved, selective). 16 × 4 = 64 types — written like ENFP-A-H — so each of the 16 has four detail types."],
        ["How long does it take?", "Once your base 16 type is set, six two-choice questions take about a minute. Without a base type, pick one of the 16 first or find it with a personality check."],
        ["What is the rarity ranking based on?", "The 64 types are split into eight bands (ultra rare, a little rare, 1 in 1,000, 1 in 100, signature, fairly common, often seen, familiar) and ranked 1–64. The top 33 follow a widely shared 64-type rarity chart; the other 31 are estimated from 16-type shares and trait tendencies. It is a playful ranking, not a survey of real population data."],
        ["Where is my detail type used?", "Saved, it appears on the home and My Vibe rarity card, on your type card and in AI readings. On the result screen you can also switch A/O and H/C yourself, preview and then save."],
        ["What happens on a tie?", "Three questions ask A/O and three ask H/C. When the count is equal on an axis, it goes to A (confident judgement) and H (open, expressive). If you prefer, change it directly on the result screen."],
        ["Is a rarer type special?", "Rarity is a playful scale of how uncommon a type is, not better or worse. Familiar types have their own strengths too; seeing the four variations within one type shows when you become decisive and when careful."],
      ],
      [
        ["16 types × two axes = 64", "Your 16 type plus A (confident judgement) / O (careful review) and H (open, expressive) / C (reserved, selective) gives 16 × 4 = 64 types, like ENFP-A-H."],
        ["Six questions, one minute", "Three questions for A/O and three for H/C — six two-way choices. You can also flip the two axes yourself, preview and save."],
        ["Reading the ladder", "All 64 are ranked 1–64 in eight bands: ultra rare, a little rare, 1 in 1,000, 1 in 100, signature, fairly common, often seen, familiar. The top 33 follow a widely shared chart and the other 31 are a playful estimate from 16-type shares and trait tendencies."],
      ]
    ),
    quiz: p(
      "Personality Check — Free 12, 48 and 72-question tests | TODAYLUCK",
      "Find your 16 type with the 12-question Today’s Me check, the precise 48-question check or the 72-question deep check (120 questions in all). Strengths, watch-outs and detail traits are free.",
      ["personality test","free MBTI test","48 question test","120 question personality test","today’s me check","16 types test"],
      "How are TODAYLUCK’s personality checks organised?",
      "TODAYLUCK has three lengths. The 12-question “Today’s me” check looks lightly at today’s mood; the 48-question check finds your usual 16 type; adding the 72-question deep check makes 120 questions and shows detail traits, strengths and struggles in more depth.",
      [
        ["Which check should I start with?", "For a first time, start with the 48-question check to find your usual vibe. For a lighter start, try the 12-question check. Once your usual type is set, the 64-type rarity ladder and chemistry get more accurate."],
        ["Can I stop halfway?", "Yes. The 48- and 72-question checks save up to where you answered on this device so you can continue later. The 12-question Today’s me check keeps one result a day."],
        ["Is it free?", "Yes. All personality checks and results are free. Sign in to keep results across devices."],
        ["How accurate are the results?", "They are fun checks to help self-understanding. They are not a diagnosis or a substitute for professional counselling."],
        ["What is the difference between the three checks?", "12 questions look at today’s mood and thoughts; 48 find your usual 16 type; 48 + 72 (120) go into 24 detail traits. The 48 and 72 use a 5-point scale (not at all – very much so)."],
      ],
      [
        ["Three lengths", "12-question Today’s me, 48-question detailed check and the 72-question deep check (120 questions together with the 48). The long ones use a 5-point scale from “not at all” to “very much so”."],
        ["Pause and resume", "The 48/72 checks save your progress on this device so you can stop and continue later. Results stay on the device and follow you across devices after sign-in."],
        ["What the result shows", "Your 16 type and axis strengths, 24 detail traits, strengths and blind spots, a surprising trait, and how you react in work, love and stress. From there you can go on to the 64-type rarity ladder."],
      ]
    ),
    "quizDaily": p(
      "Today’s Me — 12-question daily personality check | TODAYLUCK",
      "Check today’s personality lightly with 12 questions. See how today’s you differs from your usual self and look back at the last seven days. Free.",
      ["today’s me check","12 question personality test","daily personality check","today’s mood test","today’s MBTI"],
      "What is the 12-question Today’s me check?",
      "The 12-question Today’s me check asks lightly about how you think today across four axes (out/in, imagine/reality, empathy/analysis, flow/plan). It uses the same 12-question frame every day but changes some questions by date, so you can see how today’s vibe differs from your usual one.",
      [
        ["Can I take it more than once a day?", "Today’s me keeps one result a day. Taking it again updates it with the new result."],
        ["How is it different from the usual personality check?", "Instead of asking for your usual type, it asks about today’s mood and thoughts and compares them with your usual type to show which way you shifted."],
        ["Where can I see the result again?", "The Today’s me card on the home screen and the Records page show it by date. Sign in to keep it across devices."],
        ["Do the questions change every day?", "Yes. The same 12-question frame is used, but the questions picked vary by date, so each day gives a slightly different today’s you."],
        ["I don’t like the result — can I take it again?", "Taking it again updates today’s result. You can try as often as you like; the day’s record keeps the latest result."],
      ],
      [
        ["Twelve questions a day", "Three questions for each of four axes — twelve for the day. Questions vary a little by date so you see how today’s vibe differs from your usual one."],
        ["Result and record", "The result compares today with your usual type and shows the last seven days. It stays in that day’s record."],
      ]
    ),
    "quizCore": p(
      "48-Question Personality Check — Find your 16 type | TODAYLUCK",
      "Measure your four personality axes precisely with 48 questions. Strengths, watch-outs, detail trait graphs and matching types are shown free.",
      ["48 question personality test","free MBTI test","precise personality check","16 types test","trait test","free psychology test"],
      "How does the 48-question detailed check work?",
      "The 48-question check uses a 5-point scale (not at all – very much so) to measure four axes and find your usual 16 type among the 16 — free. The result shows axis strengths, strengths and blind spots and matching types, and you can continue to the 72-question deep check.",
      [
        ["How long does it take?", "About 5–7 minutes even at a relaxed pace. If you stop halfway, your answers are saved on this device so you can continue any time."],
        ["What is the difference between 48 and 120 questions?", "48 questions find the base of the four axes and 24 detail traits; adding 72 more for 120 questions shows the 24 detail traits in finer detail."],
        ["Can I see the result without signing in?", "Yes. The result is saved on this device and free to view. Sign in to keep it across devices."],
        ["Which axes does it measure?", "Whether you lean outward or inward, imagination or reality, empathy or analysis, and flow or plan."],
        ["Will my answers disappear if I quit halfway?", "No. Answers up to where you stopped are saved on this device. Come back and you continue from the next question."],
      ],
      [
        ["48 questions, 5 points", "48 questions for four axes, answered from “not at all” to “very much so”. 5–7 minutes even at an easy pace."],
        ["Result", "Axis strengths, detail traits, strengths and blind spots, and matching types, with a path on to the 72-question deep check. Answers are saved on the device so you can continue."],
      ]
    ),
    "quizDeep": p(
      "72-Question Deep Check — 120 questions, 24 detail traits | TODAYLUCK",
      "Add 72 questions to the 48-question check for 120 questions covering 24 detail traits. Strengths, watch-outs, surprising traits and responses at work, in love and under stress.",
      ["120 question personality test","deep MBTI test","72 question test","detail trait test","free personality test","deep traits"],
      "What more does the 72-question deep check tell me?",
      "The 72-question deep check is the extra set after the 48-question core check. Together they make 120 questions, measuring 24 detail traits and showing strengths, blind spots, a surprising trait and how you react in work, love and stress.",
      [
        ["Can I take it without doing the 48 first?", "The deep check continues after all 48 questions. Your earlier answers are combined automatically."],
        ["Is there an extra fee?", "No. It is free. Sign in to keep the result in your account."],
        ["How can I use the result?", "Use the detail-trait graph to see the energy and strengths you use without thinking, then compare your type on My Vibe and the rarity ladder."],
        ["What more do I learn after all 120?", "A graph of 24 detail traits, your most striking trait, how you react at work, in love and under stress, and what to look after as you grow."],
        ["Can I pause the deep check?", "Yes. Answers up to where you stopped are saved on this device; come back later and continue to 120."],
      ],
      [
        ["48 + 72 = 120 questions", "An extra 72 questions after the 48-question core check. At 120 questions, 24 detail traits are measured."],
        ["What the result adds", "Strengths and blind spots, a surprising trait, and how you react in work, love, stress and growth."],
      ]
    ),
    "quizResult": p(
      "Personality Check Result — Your 16 type and detail traits | TODAYLUCK",
      "See your personality check result again: your 16-type code, axis strength, strengths, watch-outs, detail traits and the link to your 64-type rarity rank.",
      ["personality test result","MBTI result","16 type result","trait graph","MBTI result meaning","personality result"],
      "What can I see on the result screen?",
      "The result screen shows your 16 type and code, a graph of the four axis strengths, strengths and blind spots, detail traits and your most striking surprising trait. With the 120-question deep check done you also get readings for work, love, stress and growth. Share the result or continue to the 64-type rarity ladder.",
      [
        ["How do I see the result again?", "Use “View again” on My Vibe or the link on the result screen any time. Sign in to keep it across devices."],
        ["What if my type changes when I retake the check?", "The result updates to the new one. You can retake and measure again any time."],
        ["Can I compare with a friend?", "Yes. Share the result, or invite friends to answer questions about you."],
        ["What do axis strength and detail traits mean?", "Axis strength shows how far you lean on each of the four axes. The 24 detail traits are smaller traits — six per axis. Closer to zero means you move between both sides."],
        ["Where do I see the 64-type rarity?", "Follow “64-type rarity ladder” below the result to add the A/O and H/C axes to your usual 16 type and see your 64 type and rank."],
      ],
      [
        ["What the result holds", "Your 16 type code, the four axis strengths, 24 detail traits, strengths and blind spots, your most striking surprising trait. After the 120-question check, work, love, stress and growth scenes appear too."],
        ["Going further", "Share the result or continue to the 64-type rarity ladder. Retaking updates the result."],
      ]
    ),
    love: p(
      'My Love Temperature — 20-Question Love Style Card & Match / Clash Notes | TODAYLUCK',
      'Twenty questions measure four axes (expression pace, closeness, conflict style, spark point) and give you your love temperature (°C), one of 8 love style cards, and the love scholar’s perfect-match and opposite notes.',
      ['love temperature test', 'love style card', 'love psychology test', 'perfect match', 'opposite match', 'love scholar', 'free personality quiz'],
      'What is My Love Temperature?',
      'My Love Temperature is a 20-question test that measures four axes — expression pace, closeness, conflict style and spark point — and shows a temperature between 34.0°C and 41.5°C plus one of eight love styles (Direct Flame, Cozy Ondol, Deep Dawn, Flutter Breeze, Push-Pull Master, Sweet-Salty Tsundere, Steady Safe Base, Thrill Collector). Save the result as a 1080×1920 style card image or share it by link, and see the love scholar’s two perfect matches and two opposites to watch.',
      [
        ['How many questions and how long?', '20 questions, about 2 minutes. Pick the option closest to you on each one.'],
        ['How is the result calculated?', 'Your four axis scores are averaged into a love temperature (°C), and the high/low pattern of the axes picks one of eight styles. You also see 4-axis bars, keywords, and any saved MBTI result.'],
        ['Can I save or share the style card?', 'Yes. Save it as a 1080×1920 image or share a link from the result screen, and tap any perfect-match or opposite type to see its card.'],
        ['Can I take it without an MBTI result?', 'Yes. The test is free and needs no login. If you already have an MBTI (64-type) result, it links to your card automatically.'],
      ],
      [
        ['20 questions · 4 axes', 'Expression pace, closeness, conflict style and spark point — five questions each. Pick the option closest to the real you.'],
        ['A temperature and 8 styles', 'Your four axis scores (0–100) are averaged into a love temperature from 34.0°C to 41.5°C, and their high/low pattern picks one of Direct Flame, Cozy Ondol, Deep Dawn, Flutter Breeze, Push-Pull Master, Sweet-Salty Tsundere, Steady Safe Base and Thrill Collector.'],
        ['The love scholar’s notes', 'Each result brings two perfect matches drawn like magnets and two opposites that run on parallel lines when you fight — with witty notes and real-world advice. Tap any style card to see more.'],
        ['Save and share the card', 'Save your 1080×1920 style card as an image or share a link. If you have an MBTI / 64-type result saved, it links to your card automatically.'],
      ]
    ),
    type: p(
      "{name} ({type}) Personality Type — Traits, Strengths, Matches | TODAYLUCK",
      "{type} · {name}: {lead} See strengths and the types that fit you.",
      ["{type}","{name}","{type} personality","{type} traits","{type} strengths","{type} match","MBTI type"],
      "What kind of personality type is {type} · {name}?",
      "This is {type} · {name}’s personality introduction. {lead} You can see the signature strengths, the shade to watch, a tip for today, and the types that suit you and share your kind.",
      [
        ["What is {type}’s biggest strength?", "Check the strengths section on the type card for the power {type} naturally uses. Even within one type, how you use it differs with the A/O and H/C detail traits."],
        ["Which types suit {type}?", "Below the {type} card you see a type that suits you and a type of the same kind. The matching type flips two of the four axes; the same-kind type flips just one."],
        ["What does the vibe that {type} is said to have mean?", "{type} is TODAYLUCK’s own name for the {mbti} trait combination. Seeing it together with the matching types makes it easier to understand."],
        ["What do strengths and shade mean?", "Strengths are the power the type uses naturally; the shade is what to watch when it is overused. Take one of each along with the “tip for today”."],
        ["I know my MBTI but not my detail type.", "If your usual type is set, add the A/O and H/C detail traits on the 64-type rarity ladder with six questions. Saved, the code and rank appear on this card too."],
      ],
      [
        ["The 16-type atlas", "TODAYLUCK gives each of the 16 MBTI types its own name and picture. A type card holds the introduction, strengths, the shade to watch, a tip for today, and a type that suits you and one of the same kind."],
        ["64-type detail traits", "If a 64-type detail (A/O · H/C) is saved with your usual type, the card also shows the code and rank."],
      ]
    ),
    me: p(
      "My Vibe — Compare my MBTI, friends’ view and today’s me | TODAYLUCK",
      "Compare your own check, what friends see in you and today’s you on one screen. Includes the 16-type guide and short quizzes.",
      ["my vibe","my MBTI","what friends see","today’s me","16 type guide","personality compare"],
      "What can I see on the My Vibe page?",
      "My Vibe is where you compare your own personality check result, what friends answered about you and today’s Vibe on one screen. Overlay the three on a graph, look through the 16-type atlas and short quizzes, and go on to the 64-type rarity ladder.",
      [
        ["How do I get what friends see in me?", "Send an invite link from the Friends page and a friend answers 12 questions about you; those answers pile up as your friend view. The more answers, the clearer it becomes."],
        ["What if I don’t have a type yet?", "Start the 48-question check, or pick your type directly in your profile."],
        ["Today’s me differs from my usual me — is that okay?", "Yes. Today’s you blends the day’s mood with the date’s energy, so it can differ from your usual self. Pulling again on the same day keeps the result."],
        ["What if my own result and my friends’ view differ?", "Both are different ways of seeing you. Your own result is what you answered in the check, and the friend view is the average your friends picked. Look at the axis with the biggest gap to see the distance between how you see yourself and how friends feel about you."],
        ["Where do I see my 64-type detail and rarity?", "From My Vibe, go on to the 64-type rarity ladder to see your detail type and rank. A saved detail type also appears on the home and My Vibe cards."],
      ],
      [
        ["Three faces overlaid", "Overlay your own check result, your friends’ view of you and today’s Vibe on one graph."],
        ["Where it leads", "The 16-type atlas (types you have met), short quizzes and the 64-type rarity ladder."],
      ]
    ),
    friends: p(
      "Invite Friends — See what friends see in you and your chemistry | TODAYLUCK",
      "Send an invite link, let friends answer questions about you and see what you share and where you differ on today’s question. Connect with friends and exchange today’s energy.",
      ["invite friends","what friends see","friend compatibility","today’s question","compare with friends","MBTI friends"],
      "How do I invite friends?",
      "Copy or share an invite link from the Friends page and a friend answers 12 questions about you. As answers pile up, you can compare how friends see you (their average type) with your own result, and once connected, see each other’s today energy and today’s question answers.",
      [
        ["If a friend answers, what do they see about me?", "Friends only see your nickname, usual vibe, today’s vibe, today’s question answer and one element of your birth day. Your birth date, diary, mood and dreams are not shown."],
        ["Can I disconnect from a friend?", "Yes. You can disconnect any time from the friend list; after that you can no longer see each other’s today vibe."],
        ["Do I need to sign in?", "Google sign-in is needed to create an invite link and connect with friends. A friend who came to answer can just pick a nickname and relationship and answer lightly."],
        ["Can a friend see my birth date or records?", "No. What friends see is only your nickname, usual vibe, today’s vibe, today’s question answer and one element of your birth day. Birth date, diary, mood, dreams and records are hidden."],
        ["Can I make a new invite link?", "Yes. “Make a new link” invalidates the old link; answers already received and friends already connected stay as they are."],
      ],
      [
        ["The friends’ view through an invite link", "Copy or share an invite link from the Friends page; a friend picks a nickname and relationship and answers 12 questions. Their answers pile up into how friends see you, shown next to your own result."],
        ["What friends can see", "Only nickname, usual vibe, today’s vibe, today’s question answer and one element of your birth day. Birth date, diary, mood and dreams are hidden."],
        ["Connecting and disconnecting", "From the friend list you can send an energy orb (once a day), view chemistry and disconnect."],
      ]
    ),
    records: p(
      "Records — Your daily vibe, mood, dreams and tarot archive | TODAYLUCK",
      "A calendar of today’s vibe, mood, one-line notes, dreams, tarot spreads and AI readings by date. See the vibes you met and the badges you earned at a glance.",
      ["fortune records","mood journal","dream journal","tarot records","daily calendar","daily energy record","badges"],
      "What can I see on the Records page?",
      "Records is a calendar where you revisit by date what you pulled, felt, dreamed and read: Daily Vibe, mood and one-line notes, dreams, tarot spreads and AI readings. You also see your visit streak, the vibes you have met and the badges you have collected.",
      [
        ["Do records disappear?", "They are saved on this device and in your signed-in account. Sign in to keep them across devices, and download all of your data as a JSON file from My Page any time."],
        ["Can other people see my records?", "No. Records are for your eyes only. What is shared with friends is limited to agreed items such as nickname, today’s vibe and today’s question answer."],
        ["Where do I revisit dream and tarot records?", "Tap a date to open that day’s dream, spreads, mood and notes. On the archive you can switch to the Dreams or Tarot tab to see them by date."],
        ["How do I collect badges?", "Badges are added automatically as you meet set conditions: first pull, all five plays in a day, 3/7/30-day streaks, meeting 8 or 16 vibes, 7 mood records, 3 friend answers, 3 friends and more."],
        ["Can I delete a record?", "Yes. Delete a single entry on the archive (it cannot be undone), or delete your account on My Page to remove all device and account records. You can back them up first with “Download my data” as a JSON file."],
      ],
      [
        ["A calendar by date", "Tap a date to revisit that day’s Vibe, mood and note, dreams, tarot spreads and AI readings. Playing the five rituals marks the date with element-coloured dots."],
        ["Flow and badges", "See the last seven days of element energy, insights (most met type, average mood, the element that lifts your mood), your streak and the badges you have collected."],
      ]
    ),
    mypage: p(
      "My Page — Daily routine dashboard and record settings | TODAYLUCK",
      "Check what you did and didn’t do today on the routine dashboard, and get recommendations for analyses you haven’t tried yet. Manage profile, language, reminder, data export and account deletion.",
      ["my page","daily routine","routine dashboard","fortune record settings","profile settings","export data","delete account"],
      "What can I do on My Page?",
      "On My Page, the daily routine dashboard shows what you did today and what is left, and suggests analyses you have not tried yet — AI palm and face, saju elements, 64-type detail and more. Manage your profile (nickname, birth date, what you do, usual type), a daily calendar reminder (.ics), data download and account deletion in one place.",
      [
        ["How does the routine dashboard fill up?", "Of five items — Daily Vibe and mood, one-card tarot, fortune cookie, lucky numbers or frequency, checking or making a fashion charm — only what you actually recorded today is checked automatically."],
        ["Can I delete my account and all records?", "Yes. Account deletion on My Page removes your device and account records, friend links and friends’ answers. It cannot be undone, and you may be asked to sign in again for safety."],
        ["Can I download my data?", "Yes. “Download my data” saves everything so far as a JSON file."],
        ["How do I get the daily reminder?", "Download the “Daily reminder (calendar)” file on My Page and add it to your phone calendar; it reminds you to open TODAYLUCK at 9:00 every morning. The app does not send its own push notifications."],
        ["How are untried analyses suggested?", "It finds analyses you have not tried or have not done for a while — saju elements, yearly flow, AI palm, AI face, 64-type detail — and suggests them. After 30, 60 or 90 days it comes back to suggest them again."],
      ],
      [
        ["Daily routine dashboard", "Of five items — Daily Vibe and mood, one-card tarot, fortune cookie, lucky numbers or frequency, checking or making a charm — only what you actually recorded today is checked."],
        ["Analyses you have not tried", "Saju elements, yearly flow, AI palm, AI face and 64-type detail — whichever is untried or long ago is suggested."],
        ["Settings", "Profile, a daily calendar file (.ics), data download (JSON) and account deletion."],
      ]
    ),
    charm: p(
      "Charm Workshop — Make today’s charm and save it as a wallpaper | TODAYLUCK",
      "Pick one of 16 digital charms — leave-work charm, no-read-receipt charm, rich charm and more — stamp it, save a 1080×1920 wallpaper or send it to a friend. You can also write your own charm.",
      ["charm","online charm","make a charm","today’s charm","charm wallpaper","digital charm","charm gift"],
      "What can I make in the Charm Workshop?",
      "The Charm Workshop is TODAYLUCK’s digital charm play: choose a charm that fits today’s worry or wish and finish it yourself. There are 16 charms in four themes — work & study, people, heart, money & luck — and three are recommended for today’s mood, weekday and what you do. Watch the brush write, the picture appear and the seal land, then save it as a 1080×1920 wallpaper or send it to a friend.",
      [
        ["How do I save a charm?", "When the charm is finished, press “Save as wallpaper” to download a 1080×1920 PNG. It fits a phone wallpaper or a story image right away."],
        ["Can I make a charm with my own words?", "Yes. Write in “My own charm” what you want to block or invite in up to 14 characters, and the charm is written with that phrase. Example: No oversleeping."],
        ["Can I send a charm to a friend?", "Yes. On the finished screen, press “Send to a friend” to send an envelope link. The receiver opens the envelope to see the charm."],
        ["Does a charm really work?", "It is a digital content for keeping a wish with a smile. Its power is as much as you believe and laugh — may it be a small cheer that steadies your mind."],
        ["Which charms are there, and how are they recommended?", "Sixteen charms in four themes: work & study, people, heart, money & luck (get-off-work-early charm, no-more-left-on-read charm, rich-please charm and more). If today’s mood is low you get heart and sleep charms first; weekends, Mondays and Fridays get the weekday’s charm; students and job seekers get exam and pass charms. The rest come from today’s seed, and you can pick any you like."],
        ["Does a charm expire?", "The finished screen shows today’s strength and the valid-until time (midnight tonight). The image file you saved is yours to keep."],
      ],
      [
        ["16 charms + my own", "Four themes — work & study, people, heart, money & luck — with 16 charms (get-off-work-early charm, no-more-left-on-read charm, rich-please charm and more). “My own charm” takes up to 14 characters for whatever you want to block or invite."],
        ["Three picks for today", "Low mood recommends heart and sleep charms; weekends, Mondays and Fridays recommend that day’s charm; students and job seekers get exam and pass charms first. The rest come from today’s seed, and you can choose any you like."],
        ["1080×1920 wallpaper", "When the brush, picture, words and seal finish, press “Save as wallpaper” to download a 1080×1920 PNG. It fits phone wallpapers and story images."],
        ["Send to a friend", "Press “Send to a friend” on the finished screen to send an envelope link. The receiver opens it to see the charm."],
      ]
    ),
    "charmItem": p(
      "{name} — {line} | TODAYLUCK",
      "{name} charm: {line} {use} Save it as a 1080×1920 wallpaper matched to today’s energy or send it to a friend.",
      ["{name}","charm","online charm","{name} charm","today’s charm","digital charm","charm gift"],
      "What kind of charm is {name}?",
      "{name} is a digital charm in TODAYLUCK’s Charm Workshop. {line} {use} Sign in to get it recommended for today’s energy.",
      [
        ["How do I use the {name} charm?", "{use}"],
        ["What energy does {name} suit?", "{line} It is recommended as a charm matched to today’s element and mood."],
        ["Can I send the {name} charm as a gift?", "Yes. Send an envelope link from the finished screen."],
        ["What size is a saved charm?", "A charm finished in the Charm Workshop is saved as a 1080×1920 PNG, the right ratio for a phone wallpaper or story image."],
      ],
      [
        ["What kind of charm", "{name} — {line} {use}"],
        ["How to use it", "{use} Save it as a wallpaper in the Charm Workshop or send it to a friend with an envelope link."],
      ]
    ),
    shop: p(
      "Today’s Fashion Charm Shop — 500-won daily, 1,000-won gift | TODAYLUCK",
      "Prepare a digital fashion charm matched to today’s energy (strongest element, weekday, mood, what you do): a 500-won daily image or a 1,000-won personalised gift package with the recipient’s name and a cheer line. Beta preview for now.",
      ["fashion charm","today’s fashion charm","charm shop","charm gift","500 won charm","1000 won charm","digital charm shop","gift card","energy charm"],
      "What can I get in the Fashion Charm Shop?",
      "The Fashion Charm Shop prepares digital charms chosen for today’s elements, weekday, mood and what you do, in two ways. The 500-won “Today’s Daily Fashion Charm” is one 1080×1920 image for wallpapers and stories; the 1,000-won “Personalised Energy Charm + Gift Package” adds the recipient’s name, a cheer line, an initial seal, a gift card draft and a gift link.",
      [
        ["Does it actually charge me now?", "Not yet — it is a beta preview while payments are being opened. Pressing buy opens a confirmation sheet with the product summary, price and a payment-ready notice, and lets you make a watermarked free sample preview and a gift card draft. No money is charged."],
        ["What is the difference between the 500-won and 1,000-won charms?", "500 won is one daily charm matched to today’s energy (1080×1920 high-resolution image for saving and sharing). 1,000 won adds the recipient’s name and cheer line engraving, an initial seal, a gift card and gift link, and keeping it in your collection."],
        ["Where do the recipient’s name and cheer line appear?", "Under the charm art, “To” plus the recipient’s name and the cheer line are engraved, and the first character of the recipient’s name goes on the seal. The name can be up to 12 characters and the cheer line up to 40."],
        ["Which payment methods are being prepared?", "Korean payment methods such as Toss Payments, KakaoPay and PortOne are being connected. Until payments open, you can reserve it on this device, preview a free sample and make a gift card draft."],
        ["Which charms are there, and how are they recommended?", "Sixteen charms across four themes: work & study, people, heart, money & luck. It recommends three first from the strongest element of today, the weekday, your mood and what you do, and you can tap another charm to switch."],
        ["How do I send a gift card and gift link?", "In the 1,000-won package, enter the recipient’s name and cheer line and press “Make gift card draft” to get a message and link. Copy or share it, and the receiver can open the gift card."],
      ],
      [
        ["Picked for today’s energy", "The strongest element of today’s mix, the weekday, your mood and what you do pick three charms. Tap another charm to switch to one you like."],
        ["500-won daily vs 1,000-won personalised gift", "500 won gives one charm matched to today as a 1080×1920 high-resolution image. 1,000 won adds a recipient name (12 characters) and cheer line (40), an initial seal, a gift card draft and a gift link."],
        ["Beta preview for now", "Payment connections (Toss Payments, KakaoPay, PortOne and others) are not open yet, so nothing is charged. Pressing buy opens a confirmation sheet with the summary, price and notice, plus a watermarked free sample preview and gift card draft."],
        ["For wallpapers and stories", "At 1080×1920 portrait, a charm fits a phone wallpaper or story image. The full product is high resolution without a watermark."],
      ]
    ),
    table: p(
      "Five-Element Table — Today’s energy with friends and family | TODAYLUCK",
      "A group play for 2–8 people: join one table by QR, sit with a nickname and your animal, and get a toast, role draw, mind-reading game and a table charm card made from everyone’s today energy.",
      ["five element table","group play","chemistry with friends","QR table","five elements","party game"],
      "How do I play the Five-Element Table?",
      "The Five-Element Table is a group play where two to eight people join one table from their own phones and look at today’s energy together. One person opens a table and gets a QR code and invite link; friends join with a nickname and their animal, and the mixed energy of everyone gives a toast, a role draw, a mind-reading game and a table charm card.",
      [
        ["How many people can join?", "Two to eight can sit. The game starts with two or more, and when full it says all eight seats are taken. To practise alone, try “Play on one phone”."],
        ["Do I need to sign in?", "Sign-in is needed to open a table; friends who join by link or QR can take part lightly."],
        ["How do I save the table result?", "In the last step, save or share today’s table charm card as an image, with everyone’s faces and a line."],
        ["How is each person’s element decided?", "With a birth date it is the strongest element of today’s mix; with only an animal picked it is that animal’s element. The elements also find today’s perfect-pair and sparring-pair."],
        ["Where are my nickname and animal stored?", "Nickname, animal and today’s energy are stored in Firebase while the table runs, and the link cannot be viewed after the day. Closing the table deletes them right away."],
      ],
      [
        ["Two to eight, one QR table", "One person opens a table and gets a QR code and invite link; friends scan or open the link, pick a nickname (12 characters) and their animal, and sit. “Play on one phone” lets you practise alone."],
        ["The games that follow", "Everyone’s today energy is mixed for a toast, a role draw, a mind-reading game (point at one person at once) and today’s perfect and sparring pairs."],
        ["Finish and privacy", "At the end, save the table charm card with everyone’s faces and a line. Nicknames, animals and today’s energy are stored in Firebase, invisible by link after the day, and deleted right away when the table is closed."],
      ]
    ),
    recap: p(
      "Weekly Recap Receipt — Your week’s moods and energy on one slip | TODAYLUCK",
      "See the moods, tarot cards, charms and one-minute quests you kept this week on a single receipt, and save it as a picture to share.",
      ["weekly recap", "week in review", "mood tracker", "weekly reflection", "mood receipt"],
      "What is the Weekly Recap Receipt?",
      "It gathers what you kept from Monday to Sunday on one receipt: your mood each day, how often you played, your strongest element and the one to top up next week.",
      [["When can I see it?", "Any time you have at least one day kept. You can also print the receipts of past weeks again."], ["Can I save it as a picture?", "Yes. Save it as a 1080×1920 portrait image or send it to a friend."]],
      [["How the week adds up", "Draws, tarot, mood checks, charms and quests go onto the receipt by themselves on the day you do them."]]
    ),
    quest: p(
      "Today’s 1-Minute Quest — A small mission to fill a lacking element | TODAYLUCK",
      "Try a small action within one minute that supports today’s lacking element. Filling the energy gives today’s vibe a kinder finish.",
      ["daily quest","1 minute quest","fill elements","lacking element","daily mission","daily energy","habit routine"],
      "What is today’s 1-minute quest?",
      "Today’s 1-minute quest is TODAYLUCK’s daily mission: a small action for today’s lacking element — a stretch, a glass of water, tidying up — done for one minute. There are three quests per element, followed in three 20-second steps, and finishing saves it to today’s record.",
      [
        ["How is the quest chosen?", "The quest finds the most lacking element in today’s energy mix and picks one of that element’s three quests by date."],
        ["What do I get from doing the quest?", "Today’s energy is topped up and the quest is saved. It is easy to do one a day like a routine; every minute adds up and is counted in “done so far”."],
        ["Do I need to sign in?", "No. You can try it lightly for free. Sign in to keep the record across devices."],
        ["What do the quests involve?", "Each element has three light 1-minute actions. For wood, for example, the “stretch tree”: arms up overhead, lean slowly left and right, then drop your shoulders and smile. Water, fire, earth and metal have small actions like drinking water, getting sunlight and tidying up."],
        ["Does it count if I stop in the middle?", "Stopping in the middle does not record it. Finish the full minute or press “Done” to mark today’s quest complete. Try again any time."],
      ],
      [
        ["Set by today’s lacking element", "It finds the least abundant element in today’s energy mix and picks a 1-minute quest that tops it up. Each element has three quests, one set by date."],
        ["One minute, three steps", "Press start and follow one step every 20 seconds for a minute. You can stop or press “Done”, and finishing saves it to today’s record."],
      ]
    ),
    sky: p(
      "Energy Map — See your neighborhood’s anonymous energy | TODAYLUCK",
      "Look anonymously at the energies of people around you on a map and send energy orbs to cheer each other. Location is only approximate, never identifying.",
      ["energy map","local fortune","anonymous map","neighborhood energy","today’s energy","send energy"],
      "How do I view the energy map around me?",
      "The energy map anonymously gathers the today energy and types of people who used TODAYLUCK today and shows them on a neighbourhood map. Your place and nickname show only within their set range and cannot identify you. Send an energy orb to someone who draws you as a small cheer.",
      [
        ["Is my exact location shown?", "No. The map shows only neighbourhood and region units, not your exact location or who you are. Pressing “Clear place” in the place settings turns sharing off and removes your energy from the map."],
        ["Can anyone recognise me?", "Before you connect as friends, no one can single you out. Only a friend sees your nickname and today’s vibe."],
        ["What is an energy orb?", "A small cheer that sends the element orb of today to someone shown on the map. You can send one to the same person once a day."],
        ["How do I turn off the energy map?", "Open the place settings on the energy map and press “Clear place”; sharing turns off and your energy disappears from the map. Location is shown only as a rough neighbourhood or region."],
        ["What do I need to appear on the map?", "Pull today’s Vibe and set a place on the energy map, and today’s energy goes up anonymously. Without today’s Vibe or with sharing off, you do not appear."],
      ],
      [
        ["Anonymous map", "Today’s energy and types of people who used TODAYLUCK are shown anonymously by neighbourhood. No one can be singled out before you connect as friends."],
        ["Place is your choice", "Pull today’s Vibe and set a place to appear on the map. “Clear place” in the place settings turns sharing off right away."],
        ["Energy orbs", "Send an element orb of today to someone who draws you as a cheer. Once a day per person."],
      ]
    ),
    start: p(
      "Getting Started — TODAYLUCK onboarding guide | TODAYLUCK",
      "New here? Lightly fill in your nickname, birthday and personality type and get today’s plays matched to you. Three steps and you are ready.",
      ["get started","TODAYLUCK guide","onboarding","profile setup","start daily fortune","daily fortune guide"],
      "How do I start with TODAYLUCK?",
      "The start screen is a light onboarding where you fill in a nickname, birth date and time, what you do and your usual type step by step to get today’s plays ready for you. Nothing is required and every step can be skipped. Filling them in makes your animal, star sign, saju elements, work luck and today’s mood more accurate and personal.",
      [
        ["Do I have to fill in everything?", "No. You can skip even the nickname and enjoy every play right away. Adding a birth date fills in your animal, star sign and saju elements automatically."],
        ["What is my birth date used for?", "Only for saju elements, yearly flow, work luck and the animal and star sign signals. Birth dates are never shown to friends."],
        ["I don’t know my MBTI.", "You can take a personality check right away. Find your usual vibe with the 48-question check, or pick it later in your profile."],
        ["Can I skip onboarding?", "Yes. Without a nickname or birth date you can still use every play. Fill them in any time later on My Page or in your profile; with a birth date, saju elements, animal and star sign are calculated automatically."],
        ["Why do you ask for my birth time and time zone?", "A birth time adds the hour pillar to make eight characters, and a time zone lets TODAYLUCK use the local time of where you were born if that was abroad. You can skip it if you do not know."],
      ],
      [
        ["A light onboarding", "Nickname → birth date and time → what you do and usual type. Each step can be skipped, and every play works without finishing it."],
        ["What fills in", "A birth date calculates animal, star sign, saju elements, yearly flow and today’s energy; what you do tunes work luck and charm picks."],
      ]
    ),
    meet: p(
      "Today’s Chemistry — Compare today’s energy and question answers with a friend | TODAYLUCK",
      "Compare today’s vibe with a friend’s today’s energy side by side and look at both answers to today’s question. Also suggests a topic to talk about today.",
      ["today’s chemistry","chemistry with a friend","compare today’s energy","today’s question","talk topic with a friend"],
      "How do I view today’s chemistry?",
      "Today’s Chemistry compares today’s Vibe and today’s question answers with a friend after you pull today’s Vibe. It shows how today’s vibes meet and suggests one thing worth talking about today.",
      [
        ["Which friend can I view it with?", "Pull today’s Vibe, then send a friend invite link; the friend pulls today’s Vibe too and you compare."],
        ["What is today’s question?", "A light question that changes each day. You can compare today’s answers with a friend."],
        ["Do I need to sign in?", "Yes. Google sign-in is needed to exchange chemistry with a friend."],
        ["How do I start today’s chemistry?", "First pull today’s Vibe. Tap “Today’s chemistry” on the today energy card on the home screen and send the QR or invite link; your friend joins, pulls today’s Vibe and you see the result together."],
        ["Is the other person’s information stored?", "The today’s Vibe and question answers your friend pulls are used only for the two of you to compare and are not shown to anyone else."],
      ],
      [
        ["Compare today’s energy with a friend", "After you pull today’s Vibe, a friend opens the link and pulls theirs; you see both today energies and today’s question answers side by side."],
        ["A topic for today", "A conversation topic for today is suggested from your two vibes and answers."],
      ]
    ),
    invite: p(
      "Answer a Friend’s Questions — TODAYLUCK | TODAYLUCK",
      "Open a friend’s invite link and answer 12 questions; your answers reach them. Friends only see your nickname and answers — birthdays, diaries and dreams stay private.",
      ["answer invite","answer questions","what friends see","12 questions","relationship","TODAYLUCK friends"],
      "How do I answer a friend’s invite?",
      "On a friend’s invite page you pick your nickname and your relationship with the friend, then answer 12 questions. When you send them, the friend receives only today’s Vibe, your nickname and your answers — birthday, diary, mood and dreams are not shared.",
      [
        ["Do I need to sign in to answer?", "No. Open the invite link, pick a nickname and relationship, and answer right away."],
        ["Who sees my answers?", "Only the friend who invited you. No one else can see them."],
        ["Can I invite friends too?", "Yes. Open TODAYLUCK, go to the Friends page and make your own invite link to send."],
        ["What are the 12 questions like?", "They ask how you see the friend’s usual self, answered on a 5-point scale from “not at all” to “very much so”. The wording changes with the relationship (best friend, friend, partner, family, work, new friend)."],
        ["What does the friend see after I send my answers?", "Only your nickname, your relationship, and the usual vibe (the friend view) calculated from your 12 answers along with today’s Vibe. Birth date, diary, mood and dreams are not sent."],
      ],
      [
        ["Answering a friend’s invite", "Open the invite link, pick your nickname and your relationship (best friend, friend, partner, family, work, new friend), then answer 12 questions."],
        ["What is seen and what is not", "Sending your answers passes only your nickname, today’s Vibe and your 12 answers to the friend who invited you. Private records like birthday, diary, mood and dreams are not shared."],
      ]
    ),
  },
};
