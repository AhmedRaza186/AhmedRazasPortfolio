// Voice commands for Jarvis: English, Roman Urdu and (for the Urdu recogniser) Urdu script.
// Anything that matches nothing here is sent to the AI as a question.

const intents = {
  controls: {
    stop: ['stop', 'stop the tour', 'cancel', 'quiet', 'be quiet', 'shut up', 'enough', 'ruk jao', 'ruko', 'bas', 'bas karo', 'band karo', 'chup', 'رکو', 'بس', 'بند کرو', 'خاموش'],
    pause: ['pause', 'hold on', 'wait', 'ek minute', 'thehro', 'ٹھہرو'],
    resume: ['resume', 'continue', 'carry on', 'go on', 'play', 'jari rakho', 'chalao', 'چلاؤ', 'جاری رکھو'],
    next: ['next', 'skip', 'next section', 'go next', 'agla', 'aage', 'aage chalo', 'اگلا', 'آگے'],
    prev: ['previous', 'go back', 'back', 'previous section', 'pichla', 'peeche', 'wapas', 'پچھلا', 'پیچھے', 'واپس'],
  },
  navigation: {
    home: ['ہوم', 'ہوم پیج', 'home', 'homepage', 'main page', 'main', 'start over', 'portfolio', 'wapas chalo', 'ghar chalo', 'shuru karo'],
    journey: ['سفر', 'کہانی', 'journey', 'your journey', 'story', 'your story', 'history', 'background', 'career journey', 'developer journey', 'how did you start', 'how you started', 'where did you start', 'tell me your story', 'safar', 'tumhara safar', 'aap ka safar', 'kahani', 'tumhari kahani', 'shuruat', 'apni journey dikhao'],
    work: ['کام', 'پروجیکٹ', 'پروجیکٹس', 'work', 'projects', 'project', 'all projects', 'your projects', 'my projects', 'show me your work', 'show me your projects', 'what have you built', 'what did you build', 'what have you made', 'things you built', 'everything you built', 'portfolio projects', 'archive', 'project archive', 'development work', 'builds', "builds you've made", 'kya banaya hai', 'kya banaya', 'kya kya banaya', 'tumne kya banaya', 'tumhare projects', 'sare projects', 'saare projects', 'apna kaam dikhao', 'kaam dikhao', 'bana hua kaam dikhao'],
    experience: ['تجربہ', 'ایکسپیرینس', 'نوکری', 'experience', 'your experience', 'work experience', 'professional experience', 'career', 'career experience', 'jobs', 'job history', 'employment', 'previous work', 'previous jobs', 'where have you worked', 'where did you work', "companies you've worked with", 'resume', 'résumé', 'cv', 'professional background', 'kaam ka experience', 'kaha kaam kiya', 'kahan kaam kiya', 'tumhara experience'],
    achievements: ['اچیومنٹس', 'سرٹیفکیٹ', 'ایوارڈ', 'achievements', 'achievement', 'accomplishments', 'awards', 'award', 'trophies', 'trophy', 'recognition', 'certifications', 'certificates', 'milestones', 'wins', 'highlights', 'what have you achieved', 'what did you achieve', 'your achievements', 'your awards', 'show me your awards', 'show me your achievements', 'kya achieve kiya', 'kya achievements hain', 'awards dikhao', 'certificates dikhao', 'trophies dikhao'],
    writing: ['تحریر', 'آرٹیکل', 'بلاگ', 'writing', 'writings', 'articles', 'article', 'blog', 'blogs', 'posts', 'thoughts', 'essays', 'publications', 'reads', 'reading', "things you've written", 'what have you written', 'show me your writing', 'show me your articles', 'read something', 'let me read', 'your thoughts', 'tumne kya likha', 'kya likha hai', 'apni writing dikhao', 'articles dikhao', 'blog dikhao', 'kuch parhne do']
  },
  sections: {
    hero: ['hero', 'intro section', 'introduction', 'introduction section', 'top', 'beginning', 'first section', 'first thing', 'opening', 'who are you', 'tell me about yourself', 'introduce yourself', 'what do you do', 'what do you build', 'what are you', 'developer intro', 'your introduction', 'start the tour', 'start from beginning', 'shuru se', 'pehle dikhao', 'intro dikhao', 'apne bare mein batao', 'apne baare mein batao'],
    about: ['about', 'about you', 'about yourself', 'philosophy', 'your philosophy', 'mindset', 'approach', 'your approach', 'how do you work', 'how you work', 'your process', 'development process', 'working style', 'how you build', 'how do you build', 'product thinking', 'product mindset', 'your principles', 'principles', 'beliefs', 'what do you believe', 'why do you build', 'tumhara approach', 'tum kaise kaam karte ho', 'kaise kaam karte ho', 'tumhara process', 'kaam kaise karte ho', 'soch kya hai', 'tumhari soch', 'approach dikhao'],
    work: ['selected work', 'featured work', 'featured projects', 'highlighted projects', 'best projects', 'main projects', 'projects on homepage', 'homepage projects', 'show selected work', 'show featured projects', 'what are your main projects', "projects you're proud of", 'projects you worked on', 'your best work', 'important projects', 'top projects', 'kuch projects dikhao', 'important projects dikhao', 'featured projects dikhao', 'apna best kaam dikhao'],
    skills: ['اسکلز', 'ٹیکنالوجی', 'skills', 'your skills', 'technical skills', 'expertise', 'tech stack', 'technology', 'technologies', 'technologies you use', 'what technologies do you use', 'what tech do you use', 'tools you use', 'tools', 'technologies you know', 'programming skills', 'development skills', 'coding skills', 'technical expertise', 'frontend skills', 'backend skills', 'full stack skills', 'stack', 'tech', 'frameworks', 'languages', 'what can you build', 'what are you good at', 'what do you specialize in', 'what do you work with', 'tumhari skills', 'kya kya aata hai', 'kya technologies aati hain', 'kaunsi technologies use karte ho', 'konsi technology use karte ho', 'tech stack dikhao', 'skills dikhao', 'technology dikhao', 'apna stack dikhao', 'kis cheez mein expert ho'],
    contact: ['رابطہ', 'کانٹیکٹ', 'contact', 'contact me', 'contact you', 'get in touch', 'reach out', 'reach you', 'talk to you', "let's talk", 'connect', 'connect with you', 'hire you', 'hire me', 'work with you', 'work together', 'collaborate', 'collaboration', 'email', 'your email', 'contact details', 'how can I contact you', 'how do I reach you', 'where can I contact you', "let's work together", 'tumse contact kaise karun', 'contact kaise karun', 'baat karni hai', 'baat karte hain', 'kaam karna hai', 'saath kaam karna hai', 'hire karna hai', 'contact info dikhao', 'rabta kaise karun']
  },
  actions: {
    pricing: ['price', 'prices', 'pricing', 'cost', 'how much', 'rates', 'packages', 'budget', 'kitne ka', 'kitne ki', 'kitna lagega', 'qeemat', 'rate kya hai', 'قیمت', 'کتنے کا'],
    tour: ['ٹور', 'سب دکھاؤ', 'گھماؤ', 'give me a tour', 'take me on a tour', 'show me around', 'walk me through', 'walk me through your portfolio', 'guide me', 'guide me through', 'explain your portfolio', 'show me everything', 'show me around your portfolio', 'portfolio tour', 'full tour', 'complete tour', 'begin the tour', 'mujhe tour karao', 'tour karao', 'poora portfolio dikhao', 'sab dikhao', 'sab kuch dikhao', 'mujhe sab dikhao', 'guide karo', 'pura tour karao'],
    explain: ['سمجھاؤ', 'سمجھا دو', 'یہ کیا ہے', 'explain this', 'explain this page', 'what is this', "what's this", 'tell me about this', 'tell me about this page', 'what am I looking at', 'what is this section', 'explain this section', 'explain this project', 'tell me about this project', 'tell me more', 'what does this mean', "what's going on here", 'ye kya hai', 'ye kya hai batao', 'iske bare mein batao', 'iske baare mein batao', 'ye section kya hai', 'ye page kya hai', 'isko explain karo', 'samjhao', 'samjha do', 'detail mein batao']
  }
};

// Whole-word / whole-phrase match, so "top" doesn't fire on "laptop" or "tour" on "touring".
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const keywordRegexCache = new Map();
const hasPhrase = (transcript, keyword) => {
  let re = keywordRegexCache.get(keyword);
  if (!re) {
    re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(keyword)}(?=$|[^\\p{L}\\p{N}])`, 'iu');
    keywordRegexCache.set(keyword, re);
  }
  return re.test(transcript);
};

const matchesAny = (transcript, keywords) => {
  return keywords.some(keyword => hasPhrase(transcript, keyword));
};

const QUESTION_WORDS = ['what', 'whats', "what's", 'how', 'why', 'who', 'when', 'where', 'which', 'does', 'did', 'is', 'are', 'can', 'could', 'tell me', 'kya', 'kia', 'kaun', 'kon', 'kaise', 'kaisay', 'kitna', 'kitne', 'kitni', 'kab', 'kahan', 'kyun', 'کیا', 'کون', 'کیسے', 'کتنا', 'کتنے', 'کب', 'کہاں', 'کیوں'];
const QUESTION = new RegExp(`^(?:${QUESTION_WORDS.map(escapeRegExp).join('|')})(?=\\s|$)|[?؟]$`, 'iu');
const COMMAND = /(^|\s)(show|open|go to|take me|navigate|scroll to|dikhao|dikha do|le chalo|kholo)(?=\s|$)|دکھاؤ|کھولو|لے چلو/iu;

const CONTROL_ORDER = ['stop', 'pause', 'resume', 'next', 'prev'];

// Returns what to do with a transcript, or null when it should go to the AI.
export const analyzeIntent = (transcript, { persona } = {}) => {
  // 0. Tour / speech controls (short utterances only, so longer questions still reach the AI)
  if (transcript.split(/\s+/).length <= 4) {
    const control = CONTROL_ORDER.find((c) => matchesAny(transcript, intents.controls[c]));
    if (control) return { type: 'CONTROL', action: control };
  }
  // Prices live on the client home; other visitors get the answer from the AI
  if (persona === 'client' && matchesAny(transcript, intents.actions.pricing)) return { type: 'SECTION', path: '/', id: 'pricing', name: 'Pricing' };

  // 1. Contextual actions
  if (matchesAny(transcript, intents.actions.explain)) return { type: 'CURRENT_CONTEXT' };
  if (matchesAny(transcript, intents.actions.tour) || hasPhrase(transcript, 'tour')) return { type: 'START_TOUR' };

  // A question ("what does he use?", "kaise banaya?") gets an answer from the AI;
  // a command ("show me", "open", "dikhao") navigates.
  if (QUESTION.test(transcript.trim()) && !COMMAND.test(transcript)) return null;

  // 2. Disambiguate Experience vs Work vs About vs Journey
  if (matchesAny(transcript, intents.navigation.experience)) return { type: 'PAGE', path: '/experience', name: 'Experience' };
  if (matchesAny(transcript, intents.sections.about)) return { type: 'SECTION', path: '/', id: 'about', name: 'About' };
  if (matchesAny(transcript, intents.navigation.journey)) return { type: 'PAGE', path: '/journey', name: 'Journey' };

  // 3. Sections
  if (matchesAny(transcript, intents.sections.skills)) return { type: 'SECTION', path: '/', id: 'expertise', name: 'Expertise' };
  if (matchesAny(transcript, intents.sections.contact)) return { type: 'SECTION', path: '/', id: 'contact', name: 'Contact' };
  if (matchesAny(transcript, intents.sections.work)) return { type: 'SECTION', path: '/', id: 'work', name: 'Selected Work' };
  if (matchesAny(transcript, intents.sections.hero)) return { type: 'SECTION', path: '/', id: 'top', name: 'Introduction' };
  
  // 4. Pages
  if (matchesAny(transcript, intents.navigation.achievements)) return { type: 'PAGE', path: '/achievements', name: 'Achievements' };
  if (matchesAny(transcript, intents.navigation.writing)) return { type: 'PAGE', path: '/writing', name: 'Writing' };
  if (matchesAny(transcript, intents.navigation.work)) return { type: 'PAGE', path: '/work', name: 'Work Archive' };
  if (matchesAny(transcript, intents.navigation.home)) return { type: 'PAGE', path: '/', name: 'Home' };

  return null;
};
