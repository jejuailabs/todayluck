// What a friend is asked. Twelve scenes for each relationship, in the order and direction of QUIZ in engine.js: scene|statement
const q = s => s.trim().split('\n').map(x => x.trim().split('|'));
export default {
  ui: { rlNick: 'My nickname', rlAsk: 'How do you know {name}?', rlNeedNick: 'Please enter a nickname.', rlNeedRel: 'Please choose how you know each other.', rlStart: 'Start the 12 questions', rlLead: 'Picture {name} and choose.', rlDiff: 'How I look to different people', rlOne: 'Ask people you know in other ways to compare them here.', rlWho: 'Who answered', rlSaw: 'How {name} sees me', rlStrong: 'They said this is exactly me', rlNote: 'They will see your nickname, how you know each other, and your answers.', rlCount: '{n}' },
  rel: {
    bestie: ['Best friend', 'To my best friends', q(`
      When we run into another friend|They invite them to join us
      When we talk late into the night|We drift into “what if we…” stories
      When I call in tears|They feel it with me before asking why
      When I say “come out now?”|They show up with no plan at all
      The day after a big day out|They go quiet and recharge alone
      When we choose where to eat|They pick our usual place
      When I am in the wrong|They tell me straight, best friend or not
      When we travel together|They arrive with the route and rooms all set
      When we meet after a while|They pour out every story without a pause
      When I say something offhand|They catch the meaning behind it
      On my birthday or a bad day|They send a long, heartfelt message
      On the day we meet|They double-check the time and place`)],
    friend: ['Friend', 'To my friends', q(`
      When the group chat goes quiet|They speak up and bring it back to life
      When everyone is chatting|They grow the story with wild ideas
      When a friend shares a worry|“That must be hard” comes before advice
      When the meeting place suddenly changes|They think it sounds even more fun
      In a big group|They listen quietly more than they talk
      When passing on a story|They tell it exactly, in order
      When two friends argue|They first work out who has a point
      When we pick a date|They make the poll and settle it
      With a friend of a friend|They are chatting within minutes
      When there is something new to do|They want to try what we have never done
      When someone is left out|They notice and quietly look after them
      When we split a bill|They work it out the same day`)],
    lover: ['Partner', 'To my partner', q(`
      When we both have a day off|They want to go out, not stay in
      When we walk side by side|They often talk about our far future
      When I say I feel hurt|They comfort me before asking for reasons
      On a date|They love to wander wherever we end up
      When we are both busy|They really need time alone
      When choosing a gift|They pick something useful over something romantic
      After a fight|They sort out what went wrong, point by point
      When an anniversary is near|They book early
      When we meet after work|They tell me every bit of their day
      Over one small remark|They wonder about all it might mean
      When my face changes a little|They notice at once and ask
      With replies and plans|They are always on time`)],
    family: ['Family', 'To my family', q(`
      When they come home|They start telling us about the day
      When we talk as a family|They say something nobody saw coming
      When the mood at home is low|They are the first to cheer us up
      When asked about the weekend|They say “let’s see when it comes”
      Even at a big family holiday|They slip away to rest in their room
      When something new arrives at home|They follow the manual step by step
      When the family disagrees|They say what is right rather than take sides
      In their room or at their desk|Everything has its own place
      When relatives or guests visit|They start talking and fit right in
      When something catches their interest|They talk about the dream before the details
      When one of us is sick or tired|They quietly take care and worry for long
      When there is something to do|They finish it first and rest later`)],
    work: ['Coworker', 'To my coworkers', q(`
      When a meeting goes silent|They offer an opinion first
      When a new project starts|They think of a way we have never tried
      When a coworker makes a mistake|They ask if they are okay before correcting it
      When the schedule suddenly changes|They adapt on the spot
      At lunchtime|They like a quiet break alone
      When given a task|They check past cases and numbers first
      When opinions clash|They look at what is right, not at who said it
      With a deadline|They plan it out and finish early
      With people from other teams|They make friends quickly
      In a report or presentation|They show the big picture over the details
      When someone looks worn out|They bring a coffee and say hello
      Before leaving work|They line up tomorrow’s tasks`)],
    new: ['Just met', 'To people I just met', q(`
      The day we met|They spoke to me first
      When we talk|The topic jumps freely all over the place
      When I talk about myself|They nod and really feel it with me
      When we make plans|They say let’s keep it loose
      So far|They do not seem to share much about themselves
      When I ask something|They explain with concrete examples
      When we disagree|They say so honestly, without hinting
      When we decide to meet|They set an exact time and place
      In a group|They naturally lead the conversation
      When a topic interests them|They dig for hidden meanings and possibilities
      My first impression was|A warm and thoughtful person
      When we have plans|They are always there before me`)],
  },
};
