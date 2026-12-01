import { SCIENCE_PUZZLES } from './puzzles/science';
import { LITERATURE_PUZZLES } from './puzzles/literature';
import { LOGIC_PUZZLES } from './puzzles/logic';
import { HISTORY_PUZZLES } from './puzzles/history';
import { GENERAL_PUZZLES } from './puzzles/general';

export type PuzzleDomain =
  | 'Science'
  | 'Literature & Arts'
  | 'Logic & Riddles'
  | 'History & Culture'
  | 'General';

export const PRIORITY_DOMAINS: PuzzleDomain[] = [
  'Science',
  'Literature & Arts',
  'Logic & Riddles',
  'History & Culture',
  'General',
];

export const DOMAIN_LABELS_BN: Record<PuzzleDomain, string> = {
  Science: 'বিজ্ঞান (Science)',
  'Literature & Arts': 'সাহিত্য ও শিল্প (Arts)',
  'Logic & Riddles': 'যুক্তি ও ধাঁধা (Logic)',
  'History & Culture': 'ইতিহাস ও সংস্কৃতি (History)',
  General: 'সাধারণ ও মিশ্র (Balanced)',
};

export type DifficultyTier = 1 | 2 | 3 | 4 | 5;

export type LinkTag =
  | 'optics'
  | 'botany'
  | 'astronomy'
  | 'resonance'
  | 'navigation'
  | 'harmony'
  | 'architecture'
  | 'memory'
  | 'chronicle'
  | 'symmetry';

export const LINK_TAG_LABELS_BN: Record<LinkTag, string> = {
  optics: 'আলো ও প্রতিফলন',
  botany: 'উদ্ভিদ ও প্রকৃতি',
  astronomy: 'নক্ষত্র ও আকাশ',
  resonance: 'সুর ও প্রতিধ্বনি',
  navigation: 'দিকনির্দেশ ও পথ',
  harmony: 'ছন্দ ও ভারসাম্য',
  architecture: 'স্থাপত্য ও গঠন',
  memory: 'স্মৃতি ও লিপি',
  chronicle: 'কাল ও ইতিহাস',
  symmetry: 'জ্যামিতি ও প্রতিসাম্য',
};

export type MazeThemeId =
  | 'sunlit-courtyard'
  | 'stone-archive'
  | 'twilight-garden'
  | 'ancient-ruins'
  | 'minimalist-gallery';

export interface PuzzleItem {
  id: string;
  domain: PuzzleDomain;
  difficulty: DifficultyTier;
  linkTag: LinkTag;
  type: 'multiple-choice' | 'short-answer';
  question: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  hint: string;
  clues: string[];
  explanation: string;
}

export interface StartNode {
  id: string;
  title: string;
  subtitle: string;
  theme: MazeThemeId;
  linkTag: LinkTag;
  arrivalNote: string;
  nextPathEcho: string;
  seedOffset: number;
}

export const PUZZLES: PuzzleItem[] = [
  ...SCIENCE_PUZZLES,
  ...LITERATURE_PUZZLES,
  ...LOGIC_PUZZLES,
  ...HISTORY_PUZZLES,
  ...GENERAL_PUZZLES,
];

interface NodeTemplate {
  title: string;
  subtitle: string;
  theme: MazeThemeId;
  arrivalNote: string;
  nextPathEcho: string;
}

const LINK_NODE_TEMPLATES: Record<LinkTag, NodeTemplate[]> = {
  optics: [
    { title: 'রোদ-প্রিজম চত্বর', subtitle: 'খোলা আকাশের নিচে সাতরঙা আলোর প্রাঙ্গণ', theme: 'sunlit-courtyard', arrivalNote: 'ভোরের আলো পাথরের ফোকর দিয়ে প্রাঙ্গণের মেঝেতে রঙিন রেখা এঁকেছে।', nextPathEcho: 'আলোর তির্যক রশ্মি অনুসরণ করে সামনের তোরণের দিকে এগোন।' },
    { title: 'ছায়া-গ্যালারি আর্কাইভ', subtitle: 'স্লেট পাথরের দেয়ালে ক্যামেরা-অবস্কিউরার জানালা', theme: 'stone-archive', arrivalNote: 'সরু জানালা দিয়ে দূরের পাহাড় ও গাছের স্নিগ্ধ ছায়া দেয়ালে ফুটে উঠছে।', nextPathEcho: 'প্রতিফলিত আলোর পথ ধরে পরের ধাপে এগোন।' },
    { title: 'লণ্ঠন-বাগান গোধূলি', subtitle: 'সন্ধ্যার কুয়াশায় হলুদ কাচের লণ্ঠন', theme: 'twilight-garden', arrivalNote: 'সবুজ ঝোপের পাশে ঝুলন্ত লণ্ঠনের আলো মৃদু আভা ছড়াচ্ছে।', nextPathEcho: 'ঝোপের ওপাশের খোলা আকাশের নিচে গেট অপেক্ষা করছে।' },
    { title: 'সূর্যঘড়ি ময়দান', subtitle: 'খোদাই করা প্রাচীন চুনাপাথরের সূর্য-স্তম্ভ', theme: 'ancient-ruins', arrivalNote: 'দুপুরের রোদে প্রাচীন স্তম্ভের ছায়া দিগন্তের দিকে নির্দেশ করছে।', nextPathEcho: 'ছায়ার প্রান্ত ধরে বেরোনোর তোরণ খুঁজে নিন।' },
    { title: 'শাদা আলোর উদ্যান', subtitle: 'সুষম দিনের আলোয় ঘেরা উন্মুক্ত প্রদর্শনী ক্ষেত্র', theme: 'minimalist-gallery', arrivalNote: 'খোলা আকাশ ও মৃদু হাওয়ায় পাথরের পথ শান্তভাবে এগিয়েছে।', nextPathEcho: 'আলোকিত তোরণই আপনাকে পরের অধ্যায়ে নিয়ে যাবে।' },
    { title: 'জল-দর্পণ প্রাঙ্গণ', subtitle: 'শান্ত জলাশয়ে আকাশ ও পাহাড়ের প্রতিফলন', theme: 'sunlit-courtyard', arrivalNote: 'স্বচ্ছ অগভীর জলে দূরের বৃক্ষরাজি ও খিলানের ছায়া দ্বিগুণ দেখাচ্ছে।', nextPathEcho: 'পূর্ব দিকের গেটের কাছে জলের ঢেউ মিলিয়ে গেছে।' },
    { title: 'দীপশিখা করিডোর', subtitle: 'প্রাচীন পাথুরে প্রান্তরে প্রদীপের সারি', theme: 'stone-archive', arrivalNote: 'নরম প্রদীপের আলোয় খোদাই করা পাথরের দেয়াল প্রাণবন্ত হয়ে উঠেছে।', nextPathEcho: 'এক প্রদীপ থেকে আরেক প্রদীপের দিকে পথ চলুন।' },
    { title: 'স্ফটিক লতাবিতান', subtitle: 'সন্ধ্যার বাতাসে দোল খাওয়া কাচের ঘণ্টা', theme: 'twilight-garden', arrivalNote: 'লতার ছাউনি ভেদ করে চাঁদের নরম আলো মাটিতে ঝিলিক দিচ্ছে।', nextPathEcho: 'উদ্যানের শেষ প্রান্তে উজ্জ্বল তোরণ রয়েছে।' },
    { title: 'হেলিওস শৈল-উদ্যান', subtitle: 'সূর্যালোকে ভেজা প্রাচীন বেলেপাথরের চত্বর', theme: 'ancient-ruins', arrivalNote: 'খোলা উপত্যকার পাশে রোদে পোড়া প্রাচীন ধ্বংসাবশেষ দাঁড়িয়ে আছে।', nextPathEcho: 'আলোকিত পাথুরে ফটকের দিকে এগিয়ে যান।' },
    { title: 'উত্তর-আলো স্টুডিও', subtitle: 'সবুজ ঘাসের প্রান্তে স্নিগ্ধ শ্বেত পাথর', theme: 'minimalist-gallery', arrivalNote: 'বাইরের খোলা প্রান্তরের বাতাস ও নরম আলো মন শান্ত করে দেয়।', nextPathEcho: 'সামনের খোলা দ্বার দিয়ে পরের পর্বে প্রবেশ করুন।' },
    { title: 'প্রতিসরণ বারান্দা', subtitle: 'জলধারা ঘেরা ধাপযুক্ত উন্মুক্ত প্রাঙ্গণ', theme: 'sunlit-courtyard', arrivalNote: 'পাথরের নালা দিয়ে বয়ে যাওয়া জলে সূর্যের রশ্মি ঝিকমিক করছে।', nextPathEcho: 'দূরের গেটে শান্ত আলো জ্বলছে।' },
  ],
  botany: [
    { title: 'জলপাই ও টেরাকোটা প্রাঙ্গণ', subtitle: 'রোদেলা আকাশের নিচে সবুজ বৃক্ষশ্রেণি', theme: 'sunlit-courtyard', arrivalNote: 'রুপালি জলপাই পাতার ফাঁক দিয়ে মৃদু দখিনা হাওয়া বইছে।', nextPathEcho: 'বুনো গুল্ম ও পাথরের ফাঁক দিয়ে ক্লু বোর্ড খুঁজে নিন।' },
    { title: 'ভেষজ উদ্যান আর্কাইভ', subtitle: 'প্রাচীন ওষধি বৃক্ষের ছায়ায় পাথরের মঞ্চ', theme: 'stone-archive', arrivalNote: 'দেবদারু ও তুলসী পাতার গন্ধে বাতাস ভরে উঠেছে।', nextPathEcho: 'উদ্যানের শেষ প্রান্তের তোরণ আপনাকে ডাকছে।' },
    { title: 'ফার্ন ও শিশির বন', subtitle: 'গোধূলির কুয়াশায় শ্যাওলা-ঢাকা পাথুরে পথ', theme: 'twilight-garden', arrivalNote: 'রাতজাগা জুঁই ফুল ও ভেজা শ্যাওলার স্নিগ্ধ সুবাস চারদিকে।', nextPathEcho: 'লণ্ঠনের আলোয় ঝোপঝাড়ের বাঁক চিনে নিন।' },
    { title: 'ঝুলন্ত উদ্যান ধ্বংসস্তূপ', subtitle: 'প্রাচীন পাথরের ফাটলে গজানো বট ও ডুমুর', theme: 'ancient-ruins', arrivalNote: 'লতাপাতা প্রাচীন পাথরকে জড়িয়ে প্রাকৃতিক তোরণ গড়ে তুলেছে।', nextPathEcho: 'জলাশয় পেরিয়ে পোর্টালের দিকে উঠুন।' },
    { title: 'সবুজ ঘাস ও মনোলিথ', subtitle: 'বন্য ঘাসের প্রান্তরে আধুনিক পাথুরে উদ্যান', theme: 'minimalist-gallery', arrivalNote: 'সোনালি কাশফুল ও নরম ঘাস মৃদু বাতাসে দুলছে।', nextPathEcho: 'উদ্যানের মধ্যপথ ধরে গেটে পৌঁছান।' },
    { title: 'কমলালেবুর ছায়াপথ', subtitle: 'ফলবতী বৃক্ষের সারি ঘেরা পাথরের চত্বর', theme: 'sunlit-courtyard', arrivalNote: 'রোদ-ছায়ার নকশা খোলা আকাশের নিচে মেঝেতে ভেসে উঠেছে।', nextPathEcho: 'মিউজিক স্টেশনের পাশ দিয়ে গেট দেখা যাচ্ছে।' },
    { title: 'বীজ-সংগ্রহশালা প্রাঙ্গণ', subtitle: 'কাঠের ছাউনি ও চারাগাছের বাগান', theme: 'stone-archive', arrivalNote: 'কাচের শিশি ও সবুজ চারাগাছে পরিপাটি খোলা উঠান।', nextPathEcho: 'নথিভুক্ত পথ ধরে সামনে এগোন।' },
    { title: 'পদ্ম-পুকুরের ধার', subtitle: 'গোধূলির জলে ভাসমান শাপলা ও পদ্ম', theme: 'twilight-garden', arrivalNote: 'জলের ধারে ছোট পাথরের সেতু ও লণ্ঠন শান্তি ছড়াচ্ছে।', nextPathEcho: 'পুকুরের বাঁক ঘুরে বেরোনোর দ্বারে যান।' },
    { title: 'বাবলা মরূদ্যান', subtitle: 'স্বচ্ছ ঝর্ণার পাশে ছায়াময় মরু-প্রান্তর', theme: 'ancient-ruins', arrivalNote: 'বাবলা গাছের ডালের ওপর দিয়ে শীতল বাতাস বয়ে যাচ্ছে।', nextPathEcho: 'খোদাই করা গেট দিয়ে মরূদ্যান ছাড়ুন।' },
    { title: 'বনসাই শৈল-উদ্যান', subtitle: 'পাথরের বেদিতে সাজানো প্রাচীন ক্ষুদ্র বৃক্ষ', theme: 'minimalist-gallery', arrivalNote: 'প্রতিটি ক্ষুদ্র পাইন গাছ ধৈর্য ও প্রকৃতির ভারসাম্য দেখাচ্ছে।', nextPathEcho: 'মূল প্রান্তরের দিকে এগিয়ে যান।' },
    { title: 'জাফরান প্রান্তর', subtitle: 'বেগুনি ফুল ও গেরুয়া দেয়ালের খোলা প্রাঙ্গণ', theme: 'sunlit-courtyard', arrivalNote: 'পাহাড়ি ঢালের ওপর স্নিগ্ধ সোনালি রোদ নেমে এসেছে।', nextPathEcho: 'পরবর্তী অধ্যায়ের বাতাস সামনে থেকে ভেসে আসছে।' },
  ],
  astronomy: [
    { title: 'নিরক্ষরেখা চত্বর', subtitle: 'মার্বেলের মেঝেতে পিতলের উত্তর-দক্ষিণ রেখা', theme: 'sunlit-courtyard', arrivalNote: 'দিগন্ত বিস্তৃত আকাশের নিচে সোজা পিতলের রেখা চলে গেছে।', nextPathEcho: 'সূর্যরেখা ধরে গেটের দিকে হাঁটুন।' },
    { title: 'নক্ষত্র-মানমন্দির', subtitle: 'গম্বুজখোলা পাথরের বেদি ও গ্রহচক্র', theme: 'stone-archive', arrivalNote: 'খোলা আকাশের নিচে উপবৃত্তাকার কক্ষপথের নকশা আঁকা।', nextPathEcho: 'ক্লু বোর্ডের নক্ষত্র-তালিকা মিলিয়ে নিন।' },
    { title: 'তারার মাঠ গোধূলি', subtitle: 'উন্মুক্ত সন্ধ্যার আকাশে প্রথম নক্ষত্রের ঝিলিক', theme: 'twilight-garden', arrivalNote: 'মাথার ওপর নীল-কালো আকাশ আর দিগন্তে গোধূলির মৃদু আলো।', nextPathEcho: 'ওপরে ও সামনে তাকিয়ে উজ্জ্বল তোরণ খুঁজুন।' },
    { title: 'রাশিচক্রের প্রান্তর', subtitle: 'সূর্যোদয়ের দিকে সাজানো প্রাচীন প্রস্তর স্তম্ভ', theme: 'ancient-ruins', arrivalNote: 'পাথরের দুই স্তম্ভের ফাঁক দিয়ে দূরের পাহাড়ি দিগন্ত দেখা যাচ্ছে।', nextPathEcho: 'পূর্ব দিকের স্তম্ভের দিকে পা বাড়ান।' },
    { title: 'আকাশ-মণ্ডল প্যাভিলিয়ন', subtitle: 'খোলা চত্বরের ওপর ঝোলানো পিতলের বলয়', theme: 'minimalist-gallery', arrivalNote: 'মসৃণ পাথরের ওপর সূক্ষ্ম আর্মিলারি গোলক ঘুরছে।', nextPathEcho: 'বড় বলয়ের নিচ দিয়ে গেটে পৌঁছান।' },
    { title: 'অয়নান্ত বারান্দা', subtitle: 'গ্রীষ্মের দুপুরের আলোয় ভরা খিলানপথ', theme: 'sunlit-courtyard', arrivalNote: 'বৃত্তাকার জানালা ভেদ করে সোজা রোদ মেঝেতে নেমেছে।', nextPathEcho: 'আলোর বৃত্তগুলো পেরিয়ে এগোন।' },
    { title: 'চন্দ্রকলা উদ্যান', subtitle: 'গ্রহণের হিসাব ও প্রাচীন জ্যোতির্বিদ্যা চত্বর', theme: 'stone-archive', arrivalNote: 'পাথরের ফলকে পূর্ণিমা ও অমাবস্যার চক্র খোদাই করা আছে।', nextPathEcho: 'চাঁদের হিসাবই গেটের তালা খুলবে।' },
    { title: 'বাঁকা-চাঁদের বাগান', subtitle: 'নতুন চাঁদের আদলে সাজানো সবুজ গুল্মপথ', theme: 'twilight-garden', arrivalNote: 'জ্যোৎস্না ধোয়া পাতায় রুপালি আভা ঝিলমিল করছে।', nextPathEcho: 'চাঁদের ফোয়ারা পেরিয়ে বাঁক নিন।' },
    { title: 'অ্যাস্ট্রোলেব দুর্গ', subtitle: 'সমুদ্রের হাওয়ায় ভেজা প্রাচীন ব্রোঞ্জ বলয়', theme: 'ancient-ruins', arrivalNote: 'দিগন্তের পাহাড় ও সাগরের বাতাস এখানে মুক্তভাবে প্রবাহিত হয়।', nextPathEcho: 'দিকনির্দেশ মিলিয়ে বাইরের তোরণে যান।' },
    { title: 'প্যারালাক্স গ্যালারি', subtitle: 'খোলা ফ্রেমের ভেতর দিয়ে দৃশ্যমান প্রাকৃতিক দৃশ্য', theme: 'minimalist-gallery', arrivalNote: 'পাশে সরলেই স্তম্ভের ফাঁকে দূরের অরণ্য ও পর্বত ভেসে ওঠে।', nextPathEcho: 'কেন্দ্রীয় ফ্রেমের দিকে হাঁটুন।' },
    { title: 'বিষুব-প্রান্তর', subtitle: 'সমান আলো-ছায়ার উন্মুক্ত দ্বৈত পথ', theme: 'sunlit-courtyard', arrivalNote: 'বাম ও ডান—দুই পাশের বৃক্ষশ্রেণি সমান রোদে উজ্জ্বল।', nextPathEcho: 'শান্তভাবে অপেক্ষমাণ পোর্টালে পৌঁছান।' },
  ],
  resonance: [
    { title: 'ঘণ্টা-প্রাঙ্গণ', subtitle: 'দখিনা বাতাসে দোল খাওয়া ব্রোঞ্জের ঘণ্টা', theme: 'sunlit-courtyard', arrivalNote: 'প্রতিটি মৃদু বাতাসে ওপরের ঘণ্টাগুলো থেকে মিষ্টি সুর ভেসে আসে।', nextPathEcho: 'মিউজিক স্টেশনের সুরের কাছাকাছি গিয়ে বিশ্রাম নিন।' },
    { title: 'প্রতিধ্বনি উপত্যকা', subtitle: 'বাঁকানো পাথুরে খিলানে সুরের অনুরণন', theme: 'stone-archive', arrivalNote: 'মৃদু পদশব্দও খোলা খিলানের নিচে কোমল প্রতিধ্বনি তোলে।', nextPathEcho: 'সুরময় কক্ষ পেরিয়ে গেটের দিকে যান।' },
    { title: 'দোয়েল-গোধূলি বন', subtitle: 'সন্ধ্যায় ঝর্ণার কুলকুল ধ্বনি ও পাখির ডাক', theme: 'twilight-garden', arrivalNote: 'জলপ্রপাতের মৃদু শব্দ ও রাতের ঝিঁঝিঁ মিলে শান্ত সংগীত বুনছে।', nextPathEcho: 'গেট খোলার আগে মিউজিক স্টেশনে থামুন।' },
    { title: 'মুক্তমঞ্চ ধ্বংসাবশেষ', subtitle: 'ধাপযুক্ত প্রাচীন চুনাপাথরের অর্ধবৃত্ত', theme: 'ancient-ruins', arrivalNote: 'মাঝখানের পাথর থেকে ফিসফিস করলেও দূর পর্যন্ত স্পষ্ট শোনা যায়।', nextPathEcho: 'ধাপ বেয়ে উপরের পোর্টালের দিকে উঠুন।' },
    { title: 'সুর-আঙ্গিনা', subtitle: 'কাঠের ছাউনি ও নিস্তব্ধ অরণ্য প্রান্তর', theme: 'minimalist-gallery', arrivalNote: 'সিডার কাঠের স্তম্ভ শব্দকে কোমল ও উষ্ণ করে তোলে।', nextPathEcho: 'কাঠের সারির ছন্দ ধরে এগিয়ে যান।' },
    { title: 'বায়ুবীণা ময়দান', subtitle: 'বাতাসে স্বয়ংক্রিয় সুর তোলা তামার তার', theme: 'sunlit-courtyard', arrivalNote: 'সমুদ্র থেকে আসা হাওয়ায় তারগুলোতে প্রাকৃতিক হারমোনিক্স বাজছে।', nextPathEcho: 'খোলা বাতাসের দিকে এগোন।' },
    { title: 'স্বরলিপি চত্বর', subtitle: 'সোনালি অক্ষরের গীত-পাণ্ডুলিপির বাগান', theme: 'stone-archive', arrivalNote: 'নরম আলোয় প্রাচীন স্বরলিপির পাতাগুলো জ্বলজ্বল করছে।', nextPathEcho: 'তোরণের কাছে শেষ সুর লুকানো আছে।' },
    { title: 'বাঁশের-শব্দ লতা', subtitle: 'সন্ধ্যার বাতাসে বাঁশের নলের মৃদু টোকা', theme: 'twilight-garden', arrivalNote: 'সবুজ বাঁশঝাড়ের পাশে শান্ত ও ধীর লয়ের ধ্বনি ভাসছে।', nextPathEcho: 'লণ্ঠন-জ্বলা বাঁক ধরে এগিয়ে যান।' },
    { title: 'সুরেলা প্রস্তর গিরিপথ', subtitle: 'প্রাচীন ব্যাসল্ট পাথরের গুঞ্জরিত স্তম্ভ', theme: 'ancient-ruins', arrivalNote: 'সন্ধ্যার হাওয়া প্রতিটি পাথরের স্তম্ভ ছুঁয়ে মৃদু গুঞ্জন তোলে।', nextPathEcho: 'সবচেয়ে উঁচু স্তম্ভ পেরিয়ে বেরোন।' },
    { title: 'রেজোন্যান্স স্টুডিও প্রান্তর', subtitle: 'সবুজ পাহাড়ের পাদদেশে উন্মুক্ত সুর-চত্বর', theme: 'minimalist-gallery', arrivalNote: 'বিশুদ্ধ সুর আর মুক্ত প্রকৃতি এখানে একসাথে মিলেছে।', nextPathEcho: 'প্রশস্ত প্রান্তর পেরিয়ে পোর্টালে যান।' },
    { title: 'জল-তরঙ্গ স্কয়ার', subtitle: 'অষ্টভুজ ফোয়ারায় সুরেলা জলবিন্দু', theme: 'sunlit-courtyard', arrivalNote: 'জলবিন্দুর ছন্দ পুরো যাত্রাকে প্রশান্ত ও ছন্দময় রাখে।', nextPathEcho: 'ঝর্ণার ধারা ধরে সামনে এগোন।' },
  ],
  navigation: [
    { title: 'দিকচক্র ময়দান', subtitle: 'খোলা আকাশের নিচে ষোলো-দিকের কম্পাস', theme: 'sunlit-courtyard', arrivalNote: 'কম্পাসের উত্তর কাঁটা দূরের নীল পাহাড়ের চূড়ার দিকে নির্দেশ করছে।', nextPathEcho: 'বাঁক নেওয়ার আগে ক্লু বোর্ডের দিকনির্দেশ পড়ুন।' },
    { title: 'নাবিক-মানচিত্র চত্বর', subtitle: 'সমুদ্রপথের রেখা আঁকা প্রাচীন ওক টেবিল', theme: 'stone-archive', arrivalNote: 'রেখাচিত্রগুলো কাল্পনিক দ্বীপ ও বন্দরগুলোকে একসূত্রে জুড়েছে।', nextPathEcho: 'তথ্য সংগ্রহ করে সঠিক পথ নির্ণয় করুন।' },
    { title: 'পথপ্রদর্শক ঝোপঝাড়', subtitle: 'তারার নিচে লণ্ঠন-জ্বলা প্রাকৃতিক গোলকধাঁধা', theme: 'twilight-garden', arrivalNote: 'প্রতিটি গুরুত্বপূর্ণ মোড়ে পিতলের লণ্ঠন পথ দেখাচ্ছে।', nextPathEcho: 'কীভাবে পথগুলো কেন্দ্রে ফিরে আসে খেয়াল করুন।' },
    { title: 'কাফেলা মাইলফলক দ্বার', subtitle: 'পুরোনো বাণিজ্যপথের খোদাই করা দূরত্ব-স্তম্ভ', theme: 'ancient-ruins', arrivalNote: 'পাথরের গায়ে দূরের মরূদ্যান ও যোজন হিসাব খোদাই করা আছে।', nextPathEcho: 'দিগন্তের পোর্টালের দিকে পূর্বমুখী এগোন।' },
    { title: 'ভেক্টর সরণি', subtitle: 'মসৃণ পাথুরে প্রান্তরে সরল পিতলের দিকরেখা', theme: 'minimalist-gallery', arrivalNote: 'মাটিতে বসানো পিতলের রেখা আপনাকে পথভ্রষ্ট হতে দেবে না।', nextPathEcho: 'ধাতব রেখা ধরে নির্গমন তোরণে পৌঁছান।' },
    { title: 'বাতিঘর প্রান্তর', subtitle: 'কুয়াশাচ্ছন্ন উপত্যকার ওপর উঁচু পাথরের চত্বর', theme: 'sunlit-courtyard', arrivalNote: 'উঁচু প্রান্তর থেকে দূরের সবুজ বন ও আকাশ দেখা যায়।', nextPathEcho: 'বাতিঘরের আলোর দিকে ঘুরে এগোন।' },
    { title: 'অ্যাটলাস বাগান', subtitle: 'পর্বতমালা ও দ্বীপপুঞ্জের হাতে-আঁকা মানচিত্র', theme: 'stone-archive', arrivalNote: 'উজ্জ্বল রঙিন উপকূলরেখাগুলো পিতলের কম্পাসের পাশে রাখা।', nextPathEcho: 'ক্লু বোর্ড থেকে হারানো দিকটি খুঁজে বের করুন।' },
    { title: 'নক্ষত্র-কম্পাস তৃণভূমি', subtitle: 'দিগন্ত-চিহ্ন দিয়ে ঘেরা সবুজ ঘাসের চত্বর', theme: 'twilight-garden', arrivalNote: 'পলিনেশীয় নাবিকদের আদলে চারপাশে দিগন্ত-পাথর সাজানো।', nextPathEcho: 'উজ্জ্বল গেটের দিকে স্থিরভাবে চলুন।' },
    { title: 'কেয়ার্ন গিরিপথ', subtitle: 'মরুভূমির বাঁকে পাথর সাজিয়ে রাখা পথচিহ্ন', theme: 'ancient-ruins', arrivalNote: 'পূর্ববর্তী পথিকরা মোড়গুলোতে ভারসাম্যপূর্ণ পাথরের স্তূপ রেখে গেছেন।', nextPathEcho: 'সবচেয়ে উঁচু পাথরস্তূপের পাশেই নির্গমন পথ।' },
    { title: 'গ্রিডলাইন উদ্যান', subtitle: 'সবুজ প্রান্তরের ওপর বর্গাকার টালির ছক', theme: 'minimalist-gallery', arrivalNote: 'প্রতিটি পরিচ্ছন্ন পাথর এক একটি সুষম পদক্ষেপ মাপে।', nextPathEcho: 'পদক্ষেপ গুনে গেটের কাছে যান।' },
    { title: 'বাণিজ্য-বায়ু খিলান', subtitle: 'দূরের পাহাড়মুখী খোলা খিলানপথ', theme: 'sunlit-courtyard', arrivalNote: 'দুপুরের স্নিগ্ধ বাতাস রোদেলা পথকে শীতল করে রেখেছে।', nextPathEcho: 'বাতাসের দিকে এগিয়ে পরের ধাপে যান।' },
  ],
  harmony: [
    { title: 'সোনালি অনুপাত প্রাঙ্গণ', subtitle: 'সুষম খিলান ও প্রাকৃতিক প্রশান্তি', theme: 'sunlit-courtyard', arrivalNote: 'খিলানের প্রস্থ ও স্তম্ভের উচ্চতায় চোখের আরামদায়ক ভারসাম্য।', nextPathEcho: 'সুষম রেখাগুলোই আপনাকে গেটে নিয়ে যাবে।' },
    { title: 'শান্তি-পাঠাগার উদ্যান', subtitle: 'নীরব অধ্যয়নের ছায়াময় কোণ', theme: 'stone-archive', arrivalNote: 'ঘন পাতার ছায়া ও পাথুরে বেদি মনকে স্থির রাখে।', nextPathEcho: 'নীরব পথে ছড়ানো সূত্রগুলো সংগ্রহ করুন।' },
    { title: 'কই-মাছ ও লণ্ঠন পুকুর', subtitle: 'ছোট পাথুরে সেতুর নিচে শান্ত জল', theme: 'twilight-garden', arrivalNote: 'জলের মৃদু ঢেউ আর পাথরের লণ্ঠন মিলে অপূর্ব সন্ধ্যা।', nextPathEcho: 'সেতু পার হয়ে পূর্ব দিকের তোরণে চলুন।' },
    { title: 'বীণা-উপত্যকা', subtitle: 'সাত-তারের বীণা খোদাই করা প্রাচীন স্তম্ভ', theme: 'ancient-ruins', arrivalNote: 'প্রাচীন কারুকার্যে সংগীত ও স্থাপত্যের মেলবন্ধন।', nextPathEcho: 'পোর্টালে সুরের চাবিটি মিলিয়ে নিন।' },
    { title: 'স্নিগ্ধ শ্বেত চত্বর', subtitle: 'খোলা আকাশ ও কাঠের উষ্ণতায় ভরা উদ্যান', theme: 'minimalist-gallery', arrivalNote: 'উন্মুক্ত পরিসরে প্রতিটি গাছ ও পাথর প্রাণ খুলে শ্বাস নেয়।', nextPathEcho: 'শান্ত পদক্ষেপে শেষ করিডোরে যান।' },
    { title: 'ছন্দময় স্তম্ভসারি', subtitle: 'রোদেলা মেঝেতে স্তম্ভের ছন্দময় ছায়া', theme: 'sunlit-courtyard', arrivalNote: 'সারিবদ্ধ ছায়াগুলো সংগীতের তালের মতো বিছানো।', nextPathEcho: 'একই তালে এগিয়ে গেটে পৌঁছান।' },
    { title: 'বহুস্বর উদ্যান', subtitle: 'চারটি ভিন্ন সুরের মিলনস্থল', theme: 'stone-archive', arrivalNote: 'ভিন্ন ভিন্ন সুর একত্রে মিশে এক অনন্য হারমনি সৃষ্টি করেছে।', nextPathEcho: 'সব ক্লু একসাথে মিলিয়ে গেট খুলুন।' },
    { title: 'শ্যাওলা-পথ গোধূলি', subtitle: 'নরম সবুজ শ্যাওলায় ঢাকা পাথরের ধাপ', theme: 'twilight-garden', arrivalNote: 'সন্ধ্যার শীতল কুয়াশা প্রতিটি পাথরকে কোমল করে রেখেছে।', nextPathEcho: 'পথে মিউজিক স্টেশনে একটু বিশ্রাম নিন।' },
    { title: 'ডরিক ভারসাম্য প্রাঙ্গণ', subtitle: 'খোলা আকাশের নিচে প্রাচীন স্তম্ভের সারি', theme: 'ancient-ruins', arrivalNote: 'সুগঠিত স্তম্ভগুলো ভারী পাথরকেও হালকা ও প্রাণবন্ত দেখায়।', nextPathEcho: 'যুগল স্তম্ভের মাঝ দিয়ে পার হন।' },
    { title: 'কর্ডাল গ্যালারি', subtitle: 'ম্যাপল কাঠের ঝোলানো সুর-তরঙ্গ', theme: 'minimalist-gallery', arrivalNote: 'উঁচু-নিচু কাঠের দণ্ডগুলো জ্যামিতিক সিঁড়ির মতো ঝুলছে।', nextPathEcho: 'সুরের সিঁড়ি ধরে গেটের দিকে এগোন।' },
    { title: 'চা ও সিডার বারান্দা', subtitle: 'শান্ত জলাশয়ের পাশে কাঠের আসন', theme: 'sunlit-courtyard', arrivalNote: 'উষ্ণ সিডার কাঠের গন্ধ বিকেলের রোদে ভেসে বেড়াচ্ছে।', nextPathEcho: 'সতেজ মনে পরের অধ্যায়ে যাত্রা করুন।' },
  ],
  architecture: [
    { title: 'কী-স্টোন খিলান চত্বর', subtitle: 'সিমেন্ট ছাড়াই আঁটসাঁট ট্র্যাভারটাইন খিলান', theme: 'sunlit-courtyard', arrivalNote: 'প্রতিটি পাথর নিজের ওজনে পাশের পাথরকে শক্তভাবে ধরে রেখেছে।', nextPathEcho: 'নির্গমন গেটের কাছে প্রধান কী-স্টোন চিহ্ন দেখুন।' },
    { title: 'স্থাপত্য নকশা আর্কাইভ', subtitle: 'গম্বুজ ও মিনারের নীল-নকশা', theme: 'stone-archive', arrivalNote: 'উন্মুক্ত ছাদের নিচে প্রাচীন স্থাপত্যের জ্যামিতি সাজানো।', nextPathEcho: 'প্রতিটি বাঁক সতর্কতার সাথে মেপে চলুন।' },
    { title: 'লতানো জাফরি রোটান্ডা', subtitle: 'সন্ধ্যার আইভি লতায় ঢাকা কাঠের জাফরি', theme: 'twilight-garden', arrivalNote: 'খাঁজকাটা সিডার কাঠের ফাঁক দিয়ে আকাশের তারা দেখা যাচ্ছে।', nextPathEcho: 'লতানো খিলানের নিচ দিয়ে হেঁটে যান।' },
    { title: 'অ্যাশলার দুর্গ-উদ্যান', subtitle: 'সুরকি ছাড়াই গাঁথা বহুভুজ বেলেপাথর', theme: 'ancient-ruins', arrivalNote: 'শতাব্দীর ঝড়-বৃষ্টিতেও পাথরের জোড়া অটুট রয়েছে।', nextPathEcho: 'খোদাই করা লিন্টেল গেটটি খুঁজে নিন।' },
    { title: 'ক্যান্টিলিভার জল-প্রাঙ্গণ', subtitle: 'অগভীর জলাশয়ের ওপর ভাসমান পাথরের ছাদ', theme: 'minimalist-gallery', arrivalNote: 'জ্যামিতিক ছাউনিগুলো জলের ওপর পরিষ্কার ছায়া ফেলেছে।', nextPathEcho: 'ছাউনির ছায়া ধরে পোর্টালে পৌঁছান।' },
    { title: 'টেরাকোটা লজিয়া', subtitle: 'পোড়ামাটির টালির ছাদ ও সাদা স্তম্ভ', theme: 'sunlit-courtyard', arrivalNote: 'বিকেলের রোদে পোড়ামাটির টালি উজ্জ্বল কমলা রঙে জ্বলছে।', nextPathEcho: 'টালির ছাদের পাশ দিয়ে ঘুরে এগোন।' },
    { title: 'বাট্রেস উপত্যকা', subtitle: 'আকাশছোঁয়া পাথরের পাঁজর-খিলান', theme: 'stone-archive', arrivalNote: 'সরু পাথরের খিলানগুলো অনায়াসে ছাদের ভার বহন করছে।', nextPathEcho: 'গেটের কাছে পৌঁছাতে ওপরের দিকে তাকান।' },
    { title: 'কিগুমি কাঠ-মণ্ডপ', subtitle: 'পেরেক ছাড়াই জোড়া দেওয়া সিডার কাঠের মঞ্চ', theme: 'twilight-garden', arrivalNote: 'একটিও লোহার পেরেক ছাড়া কাঠের খাঁজে পুরো ছাউনি দাঁড়ানো।', nextPathEcho: 'কাঠের ছাউনির নিচ দিয়ে এগোন।' },
    { title: 'নোসোস প্রাঙ্গণ', subtitle: 'রঙিন স্তম্ভ ও আলো-কূপ ঘেরা প্রাচীন পথ', theme: 'ancient-ruins', arrivalNote: 'ঘোরানো পথ পেরোলেই হঠাৎ খোলা রোদেলা উঠান সামনে আসে।', nextPathEcho: 'সঠিক সূত্র ধরে গেটের কাছে পৌঁছান।' },
    { title: 'টেরাজ্জো ও সবুজ প্রান্তর', subtitle: 'মার্বেল-চূর্ণের মেঝে ও খোলা দিগন্ত', theme: 'minimalist-gallery', arrivalNote: 'সূর্যের আলোয় মসৃণ পাথরের কণাগুলো মৃদু ঝিকমিক করছে।', nextPathEcho: 'কেন্দ্রীয় চত্বর পার হয়ে সামনে যান।' },
    { title: 'জলসেতু পথ', subtitle: 'পাহাড়ি ঝর্ণা বহনকারী খিলানযুক্ত জলসেতু', theme: 'sunlit-courtyard', arrivalNote: 'মাথার ওপর দিয়ে বয়ে চলা স্বচ্ছ জলের কলতান শোনা যায়।', nextPathEcho: 'পাথরের জলপথ অনুসরণ করে পোর্টালে যান।' },
  ],
  memory: [
    { title: 'স্মৃতি-প্রাসাদ অঙ্গন', subtitle: 'সংরক্ষিত স্মারক দিয়ে সাজানো খোলা কুঠুরি', theme: 'sunlit-courtyard', arrivalNote: 'প্রতিটি কোণে একটি করে প্রতীক স্মৃতি জাগিয়ে তোলে।', nextPathEcho: 'সব ক্লু বোর্ডের তথ্য একসাথে মিলিয়ে নিন।' },
    { title: 'প্যালিম্পসেস্ট উদ্যান', subtitle: 'পুরোনো লিপির নিচে লুকানো প্রাচীন অক্ষর', theme: 'stone-archive', arrivalNote: 'নতুন কালির নিচ থেকে পুরোনো ইতিহাসের ছাপ উঁকি দিচ্ছে।', nextPathEcho: 'ক্লু বোর্ডের গভীর অর্থ অনুধাবন করুন।' },
    { title: 'কোঁব্রে স্মৃতিকানন', subtitle: 'উইলো গাছের ছায়ায় শান্ত গোধূলি বেঞ্চ', theme: 'twilight-garden', arrivalNote: 'লিন্ডেন ফুলের পাপড়ি সন্ধ্যার পাথুরে পথে ঝরে পড়ছে।', nextPathEcho: 'গেটের কাছে একটি চেনা স্মৃতি অপেক্ষা করছে।' },
    { title: 'ত্রিভাষিক স্তম্ভ চত্বর', subtitle: 'তিন প্রাচীন লিপি খোদাই করা মরু-উদ্যান', theme: 'ancient-ruins', arrivalNote: 'প্রাচীন অনুবাদের সূত্রগুলো সোনালি আলোয় অপেক্ষা করছে।', nextPathEcho: 'প্রতীকগুলো মিলিয়ে পথ উন্মুক্ত করুন।' },
    { title: 'নীরব স্মৃতিগৃহ', subtitle: 'উন্মুক্ত প্রান্তরে একক নিদর্শনের বেদি', theme: 'minimalist-gallery', arrivalNote: 'প্রতিটি নিদর্শন শান্ত মনোযোগে নিজের গল্প বলে।', nextPathEcho: 'মিউজিক স্টেশনের কাছে শেষ ইঙ্গিতটি খুঁজুন।' },
    { title: 'তাঁত-শিল্পীর উঠান', subtitle: 'রোদেলা আকাশের নিচে অসমাপ্ত নকশিকাঁথা', theme: 'sunlit-courtyard', arrivalNote: 'রঙিন সুতাগুলো সিডার কাঠের ফ্রেমের পাশে গোছানো আছে।', nextPathEcho: 'তথ্যগুলো বুনে বেরোনোর রাস্তা খুলুন।' },
    { title: 'পোড়ামাটির লিপি-প্রান্তর', subtitle: 'খোদাই করা কীলক-লিপির ফলকসমূহ', theme: 'stone-archive', arrivalNote: 'প্রাচীন কবিতা ও হিসাবের ফলকগুলো রোদে-ছায়ায় সাজানো।', nextPathEcho: 'প্রাচীনতম ফলকটি গেটের দিক দেখাচ্ছে।' },
    { title: 'কিনৎসুগি কুঞ্জ', subtitle: 'সোনালি জোড়া দেওয়া পাথরের লণ্ঠন', theme: 'twilight-garden', arrivalNote: 'মেরামত করা পাত্রগুলো উষ্ণ সোনালি আলো ধরে রেখেছে।', nextPathEcho: 'প্রতিটি বাঁক আগের পথের স্মৃতি বহন করে।' },
    { title: 'বর্ষা-জলাধার ধাপ', subtitle: 'গোলাপি পাথরে কাটা শীতল সিঁড়ি ও কুণ্ড', theme: 'ancient-ruins', arrivalNote: 'জমে থাকা স্বচ্ছ জলে আকাশ ও খিলানের প্রতিবিম্ব।', nextPathEcho: 'সিঁড়ি বেয়ে রোদেলা তোরণের দিকে উঠুন।' },
    { title: 'অক্ষর-খোদাই উদ্যান', subtitle: 'পাথরে কাটা ধ্রুপদী সেরিফ বর্ণমালা', theme: 'minimalist-gallery', arrivalNote: 'আলো-ছায়ায় খোদাই করা অক্ষরগুলোর সৌন্দর্য স্পষ্ট ফুটেছে।', nextPathEcho: 'শেষ শিলালিপিটি পড়ে নিন।' },
    { title: 'স্মারক কুটির প্রাঙ্গণ', subtitle: 'পিতলের স্মারক ও শান্ত বৃক্ষছায়া', theme: 'sunlit-courtyard', arrivalNote: 'পাথরের বেঞ্চগুলো পথিককে ক্ষণিক বিশ্রামের আমন্ত্রণ জানায়।', nextPathEcho: 'সংগ্রহ করা ক্লু নিয়ে সামনে এগোন।' },
  ],
  chronicle: [
    { title: 'কালচক্র চত্বর', subtitle: 'চুনাপাথরে খোদাই করা ঋতু ও পঞ্জিকা', theme: 'sunlit-courtyard', arrivalNote: 'বসন্ত ও শরতের বিষুব চিহ্নগুলো বিশাল চত্বর ঘিরে আঁকা।', nextPathEcho: 'ঘূর্ণায়মান মাসের চিহ্ন ধরে গেটে যান।' },
    { title: 'মুদ্রণ-উদ্যান', subtitle: 'প্রাচীন কাঠের প্রেস ও ঢালাই অক্ষর', theme: 'stone-archive', arrivalNote: 'নতুন ছাপা কাগজগুলো বাতাসে শুকোতে দেওয়া হয়েছে।', nextPathEcho: 'সামনের বোর্ডগুলো থেকে মুদ্রিত ক্লু নিন।' },
    { title: 'শরৎ-পাতার সরণি', subtitle: 'গোধূলির পথে ঝরে পড়া লালচে পাতা', theme: 'twilight-garden', arrivalNote: 'ঋতু পরিবর্তনের রং প্রতিটি মোড়কে উষ্ণ করে তুলেছে।', nextPathEcho: 'ঝরা পাতার পথ ধরে নির্গমন গেটে যান।' },
    { title: 'সাংকোরে মরূদ্যান', subtitle: 'পাণ্ডুলিপি রক্ষাকারী রোদ-পোড়া প্রান্তর', theme: 'ancient-ruins', arrivalNote: 'মরুভূমির হাওয়ায় শতাব্দী প্রাচীন জ্ঞান আজও জীবন্ত।', nextPathEcho: 'সামনের বিদ্যাপীঠের তোরণে পৌঁছান।' },
    { title: 'সময়রেখা প্রাঙ্গণ', subtitle: 'সবুজ উদ্যানের মাঝে দীর্ঘ পিতলের সময়রেখা', theme: 'minimalist-gallery', arrivalNote: 'কালপঞ্জির ধাপগুলো চোখের সমান্তরালে এগিয়ে গেছে।', nextPathEcho: 'রেখা ধরে বর্তমান তোরণে পৌঁছান।' },
    { title: 'বন্দর-প্রাঙ্গণ', subtitle: 'নৌ-যাত্রার কাঠ ও পিতলের যন্ত্রপাতি', theme: 'sunlit-courtyard', arrivalNote: 'নোনা হাওয়ায় পালতোলা ছাউনি মৃদু শব্দ করছে।', nextPathEcho: 'খিলানযুক্ত ফটক দিয়ে পরের যাত্রায় যান।' },
    { title: 'ডেকামেরন কুঞ্জ', subtitle: 'কূপ ঘিরে দাঁড়িয়ে থাকা দশটি সাইপ্রেস বৃক্ষ', theme: 'stone-archive', arrivalNote: 'পাথরের বেঞ্চের পাশে যেন প্রাচীন গল্পের ফিসফাস ভাসছে।', nextPathEcho: 'পোর্টালে দশম গল্পের উত্তর মিলিয়ে নিন।' },
    { title: 'বালুঘড়ি লতাবিতান', subtitle: 'সন্ধ্যায় নীল ফুলের নিচে ঝোলানো বালুঘড়ি', theme: 'twilight-garden', arrivalNote: 'সাদা সূক্ষ্ম বালি কোনো তাড়াহুড়ো ছাড়াই ঝরে পড়ছে।', nextPathEcho: 'ধীরেসুস্থে প্রতিটি কোণ ঘুরে দেখুন।' },
    { title: 'অ্যান্টিকিথেরা প্রান্তর', subtitle: 'ব্রোঞ্জ গিয়ারের খোদাই করা প্রাচীন প্রস্তর', theme: 'ancient-ruins', arrivalNote: 'দাঁতালো চাকাগুলো প্রাচীন আকাশচক্রের হিসাব মনে করায়।', nextPathEcho: 'শেষ গিয়ারটি মিলিয়ে গেট খুলুন।' },
    { title: 'লুথিয়ার (বেহালা) আঙ্গিনা', subtitle: 'বাদ্যযন্ত্রের কাঠ শুকানোর শান্ত উদ্যান', theme: 'minimalist-gallery', arrivalNote: 'দশকের পর দশক রোদ-বাতাসে কাঠ সুরেলা হয়ে উঠেছে।', nextPathEcho: 'কাছাকাছি মিউজিক স্টেশনের সুর শুনুন।' },
    { title: 'রেশম-কাফেলা ফটক', subtitle: 'পূর্বমুখী খোলা প্রান্তর ও লণ্ঠন তোরণ', theme: 'sunlit-courtyard', arrivalNote: 'দূরের কাফেলার ঘণ্টার ধ্বনি ধীরে ধীরে পাহাড়ে মিলিয়ে যাচ্ছে।', nextPathEcho: 'তোরণ পেরিয়ে পরের অধ্যায়ে যান।' },
  ],
  symmetry: [
    { title: 'নকশা-টাইল প্রাঙ্গণ', subtitle: 'ফাঁকহীন জ্যামিতিক মার্বেল তারকা', theme: 'sunlit-courtyard', arrivalNote: 'পাঁচ-কোণা তারকাগুলো কোনো শূন্যস্থান না রেখেই চত্বর ঢেকেছে।', nextPathEcho: 'জ্যামিতিক ছন্দ অনুসরণ করে গেটে পৌঁছান।' },
    { title: 'ষড়ভুজ উদ্যান', subtitle: 'মৌচাকের আদলে সাজানো ছয়-কোণা প্রাঙ্গণ', theme: 'stone-archive', arrivalNote: 'সুষম ছয়-কোণা গঠন পথগুলোকে শান্ত ও সুশৃঙ্খল করেছে।', nextPathEcho: 'সামনের ভারসাম্যপূর্ণ পথ বেছে নিন।' },
    { title: 'প্রতিবিম্ব বাগান', subtitle: 'কেন্দ্রীয় পুকুরের দুই পাশে সমান বৃক্ষপথ', theme: 'twilight-garden', arrivalNote: 'বাম ও ডান পাশের পথগুলো জলের আয়নায় একে অপরের প্রতিরূপ।', nextPathEcho: 'সূক্ষ্ম পার্থক্যগুলো খেয়াল রেখে চলুন।' },
    { title: 'গিরিহ মণ্ডপ', subtitle: 'বেলেপাথরে খোদাই করা জ্যামিতিক বন্ধন', theme: 'ancient-ruins', arrivalNote: 'দশভুজের ভেতর তারকা ও জটিল নকশা সূক্ষ্মভাবে বোনা।', nextPathEcho: 'সোনালি গিঁট ধরে গেটের দিকে চলুন।' },
    { title: 'সুষম গ্রিড চত্বর', subtitle: 'সমতল আলোয় ভরা বর্গাকার প্রাঙ্গণ', theme: 'minimalist-gallery', arrivalNote: 'নিখুঁত জ্যামিতিক ভারসাম্য প্রতি পদক্ষেপে প্রশান্তি আনে।', nextPathEcho: 'অক্ষ বরাবর উজ্জ্বল তোরণে পৌঁছান।' },
    { title: 'অষ্টভুজ ফোয়ারা চত্বর', subtitle: 'বর্গাকার উঠানের মাঝে আট-কোণা জলাধার', theme: 'sunlit-courtyard', arrivalNote: 'অষ্টভুজ ও বর্গক্ষেত্র সুন্দর স্থাপত্যিক ছন্দে মিলেছে।', nextPathEcho: 'ফোয়ারা ঘুরে পূর্ব দিকের তোরণে যান।' },
    { title: 'ফুগ (Fugue) প্রান্তর', subtitle: 'কাঠে খোদাই করা প্রতিসম সুর-নকশা', theme: 'stone-archive', arrivalNote: 'সুরের মূল থিম সামনে ও পেছনে নিখুঁত প্রতিসাম্যে সাজানো।', nextPathEcho: 'গেটে প্রতিসাম্যের ধাঁধা সমাধান করুন।' },
    { title: 'যুগল সাইপ্রেস সরণি', subtitle: 'সন্ধ্যার পথের দুই ধারে সমান্তরাল গাছ', theme: 'twilight-garden', arrivalNote: 'সুউচ্চ সাইপ্রেস গাছগুলো শান্ত প্রহরীর মতো দাঁড়িয়ে আছে।', nextPathEcho: 'লণ্ঠনের মাঝখান দিয়ে এগিয়ে যান।' },
    { title: 'বহুভুজ দুর্গ-উদ্যান', subtitle: 'প্রতিসম পাথরের খাঁজে গাঁথা খিলান', theme: 'ancient-ruins', arrivalNote: 'অভিকর্ষ ও প্রতিসাম্য পাথরগুলোকে দৃঢ়ভাবে বেঁধে রেখেছে।', nextPathEcho: 'মূল খিলানের নিচ দিয়ে পার হন।' },
    { title: 'দর্পণ ঘনক প্রাঙ্গণ', subtitle: 'স্লেট-পাথরের কালো জলাধারে আকাশের ছায়া', theme: 'minimalist-gallery', arrivalNote: 'স্থির জলে মেঘ ও গাছের ছায়া ক্রিস্টালের মতো স্বচ্ছ।', nextPathEcho: 'প্রতিবিম্ব অনুসরণ করে দ্বারে পৌঁছান।' },
    { title: 'ফিবোনাচ্চি সোপান', subtitle: 'সুষম অনুপাতে উঠে যাওয়া পাথরের ধাপ', theme: 'sunlit-courtyard', arrivalNote: 'প্রতিটি ধাপ সোনালি অনুপাতে প্রসারিত হয়েছে।', nextPathEcho: 'সোপান বেয়ে পরের স্টেজে প্রবেশ করুন।' },
  ],
};

const LINK_TAGS: LinkTag[] = [
  'optics',
  'botany',
  'astronomy',
  'resonance',
  'navigation',
  'harmony',
  'architecture',
  'memory',
  'chronicle',
  'symmetry',
];

export const START_NODES: StartNode[] = LINK_TAGS.flatMap((tag, tagIdx) =>
  LINK_NODE_TEMPLATES[tag].map((tpl, idx) => ({
    id: `start-${tag}-${String(idx + 1).padStart(2, '0')}`,
    title: tpl.title,
    subtitle: tpl.subtitle,
    theme: tpl.theme,
    linkTag: tag,
    arrivalNote: tpl.arrivalNote,
    nextPathEcho: tpl.nextPathEcho,
    seedOffset: tagIdx * 100 + idx * 17 + 7,
  }))
);

export const THEME_LABELS: Record<MazeThemeId, string> = {
  'sunlit-courtyard': 'রোদেলা প্রাঙ্গণ (Sunlit Courtyard)',
  'stone-archive': 'পাথুরে আর্কাইভ (Stone Archive)',
  'twilight-garden': 'গোধূলি উদ্যান (Twilight Garden)',
  'ancient-ruins': 'প্রাচীন ধ্বংসাবশেষ (Ancient Ruins)',
  'minimalist-gallery': 'উন্মুক্ত উদ্যান-গ্যালারি (Open Gallery)',
};
