// Replies to the question of the day (same order as `questions`, one per option) and to the mood of the day (1-5, three each).
const rows = s => s.trim().split('\n').map(x => x.split('|'));
export default {
  q: rows(`
You don’t leave a free day lonely. That name you just thought of? Send a message.|Empty is the good part. Enjoy a day you don’t have to explain to anyone.
One step past the edge of the map. Even getting lost turns into a story.|Half of a trip is the food. One sure meal can save the day.
Arms before words. That kind of warmth is remembered for years.|You help best when you know why. A calm question can hold someone up.
You trust tomorrow’s you. Just don’t forget the alarm.|Tomorrow is already in order. You can sleep easy tonight.
More candles, bigger wishes. A birthday remembered by its laughter.|One or two is plenty. A long talk is the best present.
Two hours living somewhere else. It takes a while to come back, doesn’t it?|It stays because it feels like yours. You have an eye for small scenes.
Warm is the word that stays with you. Try handing it to someone today.|It’s good when someone notices how you think. That mind worked well today.
Your bag is a small expedition. Something nice may be waiting at the bottom.|You could find it all with your eyes closed. Small order makes a light day.
One sentence and the ride gets shorter. The building feels friendlier already.|Exactly the right distance. Quiet kindness gets through too.
You can’t wait for the next chapter. No spoilers about today, though!|There’s somewhere you want to be right now. Is it your bed, by any chance?
You read the temperature first. Words hurt less because of it.|With good reasons you don’t wobble. Add one slow breath and it’s perfect.
An adventure, even on the menu. Today’s gamble may be your next regular.|The taste you know wins. You made a good choice long ago and kept it.
People are how you recover. Whose face helped today?|The blanket never lets you down. Put the phone away too for a full charge.
You look for answers in worlds that don’t exist. Imagination grows with use.|Read today, use tomorrow. One underlined sentence can change a day.
They’ll see the thought before they unwrap it. One handwritten line finishes it.|A gift that comes to mind every time it’s used. Only good listeners can pick those.
Replies have their own timing. Did someone just cross your mind?|You don’t keep people waiting. That one second builds a lot of trust.
You’re the heartbeat of the chat. Who laughed first today?|So you were reading all along. Your one line is always the funniest.
A new film starts every night. May you fall asleep at a good scene.|Tomorrow’s list just switched on. Write it down and sleep comes faster.
Your heart went right into the screen. Feeling a lot is a real gift.|You even give sadness a reason. The second viewing will be better still.
When it strikes, the whole place is reborn. That moment might be today.|A set time leaves no room for delay. And the coffee afterwards tastes best.`),
  mood: rows(`
Getting through today was enough. Leave the rest to tomorrow.|You called a hard day hard, and that’s good. Start with something warm to drink.|Some days are like this. Be kindest to yourself tonight.
A flat day is a resting day. Want to fill one small corner with something you like?|If it wasn’t terrible, that will do. How about one favorite song?|A quiet day is a breath before the next one.
“Okay” is worth more than it sounds. A round of applause for a safe day.|A day without trouble is the hardest kind to get. You made it through.|Just the right temperature today. You’re doing pretty well.
The good feeling reaches all the way here. What was it thanks to?|Think of today’s best moment once more and it doubles.|Share a little of this mood and it lasts longer.
One more great day in the collection! Write it down for later.|Five out of five! Days like this are made for showing off.|You really shone today. Save this scene just as it is.`),
  ui: {
    qSame: 'A very {x} choice, just like the usual you.', qOther: 'Usually you’re {x}. Today your “{a}” side looked up.', qNoType: 'This choice leans “{a}”.', qFindType: 'Find my type', qTally: 'Your picks so far', qAsk: 'What would a friend pick? Ask ↗', qShare: '{q} ① {a} ② {b} — What about you?',
    moodWeek: 'Last 7 days', moodUp: 'Your mood is up from yesterday.', moodDown: 'A little lower than yesterday. That’s okay.', moodEven: 'The same mood as yesterday.', moodNotes: ['What was hard, in one line', 'One small scene from today', 'What kept today safe', 'What made it good?', 'Keep this moment'], moodCookie: 'Crack a cookie', moodTarot: 'Pull a card', noteKept: 'Your one-line diary is saved.',
  },
};
