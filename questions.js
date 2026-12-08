'use strict';

// Starter question bank.
//   ask  = how the question reads to the creator (second person)
//   text = how it reads to the guesser ({name} is replaced with the creator's name)
//   tag  = used by the analytics to suggest follow-up questions
// Types: mc (multiple choice), tot (this or that), tf (true/false),
//        slider (scale 1-10), text (short answer, graded by the creator if not an obvious match)

const TF = ['True', 'False'];
const Q = (id, mode, type, ask, text, options, tag) => ({
  id,
  mode,
  type,
  ask,
  text,
  options: options || null,
  tag,
});

const BANK = [
  // ---------- friendship ----------
  Q('f01', 'friend', 'mc', "What's your go-to comfort food?", "What's {name}'s go-to comfort food?", ['Pizza', 'Biryani', 'Noodles', 'Burgers', 'Desserts'], 'food'),
  Q('f02', 'friend', 'tot', 'Are you a morning person or a night owl?', 'Is {name} a morning person or a night owl?', ['Morning person', 'Night owl'], 'habits'),
  Q('f03', 'friend', 'mc', "What's your perfect free day?", "What's {name}'s perfect free day?", ['Binge-watching', 'Out with friends', 'Sleeping in', 'Gaming or hobbies', 'Exploring somewhere new'], 'fun'),
  Q('f04', 'friend', 'tf', "True or false: you've cried during a movie this year.", 'True or false: {name} cried during a movie this year.', TF, 'memories'),
  Q('f05', 'friend', 'slider', 'How good are you at keeping secrets? (1–10)', 'How good is {name} at keeping secrets? (1–10)', null, 'personality'),
  Q('f06', 'friend', 'mc', "What's your biggest pet peeve?", "What's {name}'s biggest pet peeve?", ['Loud chewing', 'Being late', 'Slow walkers', 'Being left on read', 'Messy spaces'], 'personality'),
  Q('f07', 'friend', 'tot', 'Would you rather fly or be invisible?', 'Would {name} rather fly or be invisible?', ['Fly', 'Be invisible'], 'fun'),
  Q('f08', 'friend', 'mc', 'What are you most likely doing at 2am?', 'What is {name} most likely doing at 2am?', ['Scrolling reels', 'Raiding the fridge', 'Overthinking', 'Sleeping like a log', 'Studying or working'], 'habits'),
  Q('f09', 'friend', 'text', 'What song do you always sing along to?', 'What song does {name} always sing along to?', null, 'music'),
  Q('f10', 'friend', 'mc', 'How do you handle stress?', 'How does {name} handle stress?', ['Talks it out', 'Goes quiet', 'Eats', 'Distracts with shows or games', 'Stays busy'], 'personality'),
  Q('f11', 'friend', 'tot', 'Texting or calling?', 'Does {name} prefer texting or calling?', ['Texting', 'Calling'], 'habits'),
  Q('f12', 'friend', 'slider', 'How adventurous are you with new food? (1–10)', 'How adventurous is {name} with new food? (1–10)', null, 'food'),
  Q('f13', 'friend', 'mc', 'Which dream trip would you pick?', 'Which dream trip would {name} pick?', ['A beach', 'The mountains', 'A big city', 'A road trip', 'A heritage tour'], 'future'),
  Q('f14', 'friend', 'tf', "True or false: you'd pick a dog over a cat.", 'True or false: {name} would pick a dog over a cat.', TF, 'fun'),
  Q('f15', 'friend', 'mc', "What's your biggest fear?", "What's {name}'s biggest fear?", ['Heights', 'Public speaking', 'Bugs', 'Being alone', 'Failure'], 'personality'),
  Q('f16', 'friend', 'text', "What's your dream job?", "What's {name}'s dream job?", null, 'future'),
  Q('f17', 'friend', 'tot', 'Is your phone usually on silent or on ring?', "Is {name}'s phone usually on silent or on ring?", ['Silent', 'Ring or vibrate'], 'habits'),
  Q('f18', 'friend', 'mc', 'What would you do first if you won the lottery?', 'What would {name} do first after winning the lottery?', ['Travel', 'Buy a house', 'Invest it', 'Treat everyone', 'Buy gadgets'], 'future'),
  Q('f19', 'friend', 'tf', 'True or false: you have a hidden talent.', "True or false: {name} has a hidden talent most people don't know about.", TF, 'memories'),
  Q('f20', 'friend', 'slider', 'How punctual are you? (1 = always late, 10 = always early)', 'How punctual is {name}? (1 = always late, 10 = always early)', null, 'habits'),
  Q('f21', 'friend', 'mc', "What's your favorite season?", "What's {name}'s favorite season?", ['Summer', 'Monsoon', 'Autumn', 'Winter', 'Spring'], 'fun'),
  Q('f22', 'friend', 'tot', 'Beaches or mountains?', 'Does {name} prefer beaches or mountains?', ['Beaches', 'Mountains'], 'fun'),
  Q('f23', 'friend', 'mc', "What's your love language?", "What's {name}'s love language?", ['Words of affirmation', 'Quality time', 'Gifts', 'Acts of service', 'Hugs'], 'personality'),
  Q('f24', 'friend', 'text', "What's your most-used emoji?", "What's {name}'s most-used emoji?", null, 'fun'),

  // ---------- extra friendship questions (used for Round 2 and swaps) ----------
  Q('f25', 'friend', 'mc', "What's your ideal rainy day?", "What's {name}'s ideal rainy day?", ['Staying in with a movie', 'Chai and a long chat', 'Going for a walk anyway', 'Napping', 'Cooking something warm'], 'fun'),
  Q('f26', 'friend', 'tot', 'Do you prefer surprises or plans?', 'Does {name} prefer surprises or plans?', ['Surprises', 'Plans'], 'personality'),
  Q('f27', 'friend', 'mc', 'How do you usually reply to messages?', 'How does {name} usually reply to messages?', ['Instantly', 'After a few hours', 'Voice notes', 'Memes only', 'Whenever they remember'], 'habits'),
  Q('f28', 'friend', 'slider', 'How competitive are you? (1-10)', 'How competitive is {name}? (1-10)', null, 'personality'),
  Q('f29', 'friend', 'mc', "What's your go-to drink order?", "What's {name}'s go-to drink order?", ['Chai', 'Coffee', 'Cold drink', 'Juice', 'Plain water'], 'food'),
  Q('f30', 'friend', 'tf', 'True or false: you sing in the shower.', 'True or false: {name} sings in the shower.', TF, 'fun'),
  Q('f31', 'friend', 'mc', 'What kind of music do you play the most?', 'What kind of music does {name} play the most?', ['Bollywood', 'Pop', 'Hip hop', 'Indie', 'Old classics'], 'music'),
  Q('f32', 'friend', 'text', "What's your most replayed movie or show?", "What's {name}'s most replayed movie or show?", null, 'memories'),
  Q('f33', 'friend', 'tot', 'A quiet night in or a big night out?', 'Does {name} pick a quiet night in or a big night out?', ['Quiet night in', 'Big night out'], 'habits'),
  Q('f34', 'friend', 'mc', 'What would you love to learn next?', 'What would {name} love to learn next?', ['A language', 'An instrument', 'Cooking', 'Coding', 'Photography'], 'future'),

  // ---------- couple ----------
  Q('c01', 'couple', 'mc', "What's your ideal date night?", "What's {name}'s ideal date night?", ['Dinner out', 'Movie at home', 'A long drive', 'An adventure activity', 'Cooking together'], 'romance'),
  Q('c02', 'couple', 'mc', "What's your love language?", "What's {name}'s love language?", ['Words of affirmation', 'Quality time', 'Gifts', 'Acts of service', 'Hugs'], 'romance'),
  Q('c03', 'couple', 'tot', 'Are you a planner or spontaneous?', 'Is {name} a planner or spontaneous?', ['Planner', 'Spontaneous'], 'habits'),
  Q('c04', 'couple', 'mc', 'What would you love to receive most?', 'What would {name} love to receive most?', ['A surprise gift', 'A handwritten note', 'A planned trip', 'A home-cooked meal', 'A playlist made for them'], 'romance'),
  Q('c05', 'couple', 'mc', "What's your biggest green flag?", "What's {name}'s biggest green flag?", ['Honesty', 'Humor', 'Kindness', 'Loyalty', 'Ambition'], 'personality'),
  Q('c06', 'couple', 'tf', 'True or false: you remember small details about the plans we make.', 'True or false: {name} remembers small details about the plans you make together.', TF, 'habits'),
  Q('c07', 'couple', 'slider', 'How romantic are you? (1–10)', 'How romantic is {name}? (1–10)', null, 'romance'),
  Q('c08', 'couple', 'mc', "What's your dream getaway?", "What's {name}'s dream getaway?", ['A beach', 'The mountains', 'A European city tour', 'A wildlife safari', 'A cozy staycation'], 'future'),
  Q('c09', 'couple', 'tot', 'Cuddle on the couch or go for a walk?', 'Would {name} rather cuddle on the couch or go for a walk?', ['Cuddle on the couch', 'Go for a walk'], 'romance'),
  Q('c10', 'couple', 'text', 'What nickname do you love being called?', 'What nickname does {name} love being called?', null, 'romance'),
  Q('c11', 'couple', 'mc', 'How do you apologize after a fight?', 'How does {name} apologize after a fight?', ['Says sorry quickly', 'Writes a long text', 'Brings food', 'Gives space, then talks', 'Makes a joke'], 'personality'),
  Q('c12', 'couple', 'mc', "What's your biggest pet peeve in a partner?", "What's {name}'s biggest pet peeve in a partner?", ['Ignored messages', 'Being late', 'Messy habits', 'Not listening', 'Overspending'], 'personality'),
  Q('c13', 'couple', 'slider', 'How much do you love surprises? (1–10)', 'How much does {name} love surprises? (1–10)', null, 'fun'),
  Q('c14', 'couple', 'tf', "True or false: you'd rather stay in than go to a party.", 'True or false: {name} would rather stay in than go to a party.', TF, 'habits'),
  Q('c15', 'couple', 'mc', "What's your favorite way to spend a lazy Sunday?", "What's {name}'s favorite way to spend a lazy Sunday?", ['Sleeping in', 'Binge-watching', 'Cooking something nice', 'Going out for brunch', 'Doing absolutely nothing'], 'fun'),
  Q('c16', 'couple', 'tot', 'Sweet or savory?', 'Is {name} team sweet or team savory?', ['Sweet', 'Savory'], 'food'),
  Q('c17', 'couple', 'text', "What's your favorite memory of us?", "What's {name}'s favorite memory with you?", null, 'memories'),
  Q('c18', 'couple', 'mc', "What's your dream home vibe?", "What's {name}'s dream home vibe?", ['Cozy cottage', 'City apartment', 'Beach house', 'Villa with a garden', 'Mountain cabin'], 'future'),
  Q('c19', 'couple', 'tf', 'True or false: you still keep something from our early days.', 'True or false: {name} still keeps something from your early days together.', TF, 'memories'),
  Q('c20', 'couple', 'mc', 'Which holiday do you love most?', 'Which holiday does {name} love most?', ['Diwali', "New Year's Eve", 'Christmas', 'Holi', 'Birthdays'], 'fun'),
  Q('c21', 'couple', 'slider', 'How good are you at planning surprises? (1–10)', 'How good is {name} at planning surprises? (1–10)', null, 'romance'),
  Q('c22', 'couple', 'mc', "What's your idea of a perfect anniversary?", "What's {name}'s idea of a perfect anniversary?", ['A fancy dinner', 'A quiet staycation', 'A trip', 'Gifts and cake', 'Going back to where it started'], 'romance'),
  Q('c23', 'couple', 'tot', 'Are you more of a texter or a caller in a relationship?', 'Is {name} more of a texter or a caller in a relationship?', ['Texter', 'Caller'], 'habits'),
  Q('c24', 'couple', 'mc', 'What are you like when you are hangry?', 'What is {name} like when hangry?', ['Silent', 'Snappy', 'Dramatic', 'Jokes it off', 'Totally fine'], 'food'),
  // ---------- extra couple questions ----------
  Q('c25', 'couple', 'mc', 'What makes you feel most appreciated?', 'What makes {name} feel most appreciated?', ['A heartfelt compliment', 'Help with chores', 'Undivided attention', 'A thoughtful gift', 'A surprise plan'], 'romance'),
  Q('c26', 'couple', 'tot', 'Morning cuddles or late night talks?', 'Does {name} pick morning cuddles or late night talks?', ['Morning cuddles', 'Late night talks'], 'romance'),
  Q('c27', 'couple', 'mc', 'Where would you pick for a first date?', 'Where would {name} pick for a first date?', ['A cafe', 'A park or beach', 'A movie', 'A food street', 'A concert'], 'romance'),
  Q('c28', 'couple', 'slider', 'How good are you at remembering dates? (1-10)', 'How good is {name} at remembering dates? (1-10)', null, 'habits'),
  Q('c29', 'couple', 'tf', "True or false: you'd happily try your partner's favorite hobby.", "True or false: {name} would happily try their partner's favorite hobby.", TF, 'personality'),
  Q('c30', 'couple', 'text', 'What song reminds you of us?', 'What song reminds {name} of you two?', null, 'music'),
  Q('c31', 'couple', 'mc', "What's your dream way to celebrate a win?", "What's {name}'s dream way to celebrate a win?", ['Fancy dinner', 'Party with friends', 'Quiet night together', 'A small trip', 'New outfit or gadget'], 'fun'),
  Q('c32', 'couple', 'tot', 'Cook together or order in?', 'Would {name} rather cook together or order in?', ['Cook together', 'Order in'], 'food'),
  Q('c33', 'couple', 'mc', 'What do you value most in a long-term partner?', 'What does {name} value most in a long-term partner?', ['Trust', 'Humor', 'Ambition', 'Kindness', 'Shared goals'], 'personality'),
  Q('c34', 'couple', 'text', 'Where do you imagine us in five years?', 'Where does {name} imagine you two in five years?', null, 'future'),
];

const BANK_BY_ID = new Map(BANK.map((b) => [b.id, b]));

// Translations of the bank, by language then id: { ask, text, options }. Missing entries fall back to English.
const I18N = require('./questions-i18n');
const LANGS = ['en', ...Object.keys(I18N)];
// true/false options stay 'True'/'False' in every language: the page shows them translated.
function localize(b, lang) {
  const tr = b && I18N[lang] && I18N[lang][b.id];
  return tr ? { ...b, ask: tr.ask, text: tr.text, options: b.type === 'tf' ? b.options : tr.options || b.options } : b;
}

module.exports = { BANK, BANK_BY_ID, LANGS, localize };
