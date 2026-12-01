export type CharacterGender = 'female' | 'male';

export type HairStyle =
  | 'bob-visor'
  | 'tactical-cap'
  | 'braided-scarf'
  | 'urban-headphones'
  | 'twin-buns'
  | 'beanie-fade';

export type OutfitStyle =
  | 'field-parka'
  | 'tactical-vest'
  | 'ranger-coat'
  | 'urban-hoodie'
  | 'star-cape'
  | 'craft-jacket';

export type AccessoryStyle =
  | 'tactical-pack'
  | 'map-cylinder'
  | 'herb-satchel'
  | 'sling-rig'
  | 'compass-core'
  | 'draft-case';

export interface CharacterDefinition {
  id: string;
  name: string;
  englishName: string;
  gender: CharacterGender;
  role: string;
  personality: string;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  accessoryStyle: AccessoryStyle;
  hasSpectacles?: boolean;
  hasBeard?: boolean;
  palette: {
    skin: string;
    hair: string;
    eye: string;
    primary: string;
    secondary: string;
    accent: string;
    trousers: string;
    boots: string;
    metal: string;
  };
}

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: 'arunima-sen',
    name: 'অরুণিমা সেন',
    englishName: 'Arunima Sen',
    gender: 'female',
    role: 'সংরক্ষক · Archivist',
    personality: 'তীক্ষ্ণ দৃষ্টিসম্পন্ন ও শান্ত স্বভাবের অভিযাত্রী, প্রাচীন পাণ্ডুলিপি ও নকশা পড়তে পারদর্শী।',
    hairStyle: 'bob-visor',
    outfitStyle: 'field-parka',
    accessoryStyle: 'tactical-pack',
    hasSpectacles: true,
    palette: {
      skin: '#f2cbb4',
      hair: '#1f1b24',
      eye: '#5b3a29',
      primary: '#e5dfd3',
      secondary: '#8f293b',
      accent: '#e0a43b',
      trousers: '#1f2631',
      boots: '#2d201c',
      metal: '#e5b95c',
    },
  },
  {
    id: 'abir-mukherjee',
    name: 'আবির মুখার্জি',
    englishName: 'Abir Mukherjee',
    gender: 'male',
    role: 'মানচিত্রকার · Cartographer',
    personality: 'দক্ষ পথপ্রদর্শক, যিনি সূর্যের ছায়া ও প্রাচীন মিনার দেখে দিক নির্ণয় করেন।',
    hairStyle: 'tactical-cap',
    outfitStyle: 'tactical-vest',
    accessoryStyle: 'map-cylinder',
    palette: {
      skin: '#e6b793',
      hair: '#181820',
      eye: '#2d4a3e',
      primary: '#3c5a4a',
      secondary: '#252e3a',
      accent: '#e58f38',
      trousers: '#232b34',
      boots: '#2e221b',
      metal: '#d4a64a',
    },
  },
  {
    id: 'meghla-chowdhury',
    name: 'মেঘলা চৌধুরী',
    englishName: 'Meghla Chowdhury',
    gender: 'female',
    role: 'উদ্ভিদবিদ · Botanist',
    personality: 'প্রকৃতিপ্রেমী ও কৌতূহলী গবেষক, অরণ্য ও প্রাঙ্গণের গাছপালা থেকে সূত্র খুঁজে নেন।',
    hairStyle: 'braided-scarf',
    outfitStyle: 'ranger-coat',
    accessoryStyle: 'herb-satchel',
    palette: {
      skin: '#c98e68',
      hair: '#141218',
      eye: '#3b261d',
      primary: '#526b44',
      secondary: '#efe7d6',
      accent: '#cf643e',
      trousers: '#2c2925',
      boots: '#3f291e',
      metal: '#d6ae5e',
    },
  },
  {
    id: 'rafsan-ahmed',
    name: 'রাফসান আহমেদ',
    englishName: 'Rafsan Ahmed',
    gender: 'male',
    role: 'সাউন্ড স্কাউট · Acoustic Scout',
    personality: 'শান্ত স্বরের সংগীতপ্রেমী; প্রতিটি মিউজিক স্টেশনের সুর ও প্রতিধ্বনি তার প্রিয়।',
    hairStyle: 'urban-headphones',
    outfitStyle: 'urban-hoodie',
    accessoryStyle: 'sling-rig',
    palette: {
      skin: '#dda886',
      hair: '#1c181d',
      eye: '#264f73',
      primary: '#26466d',
      secondary: '#e2e8f0',
      accent: '#38bdf8',
      trousers: '#181e29',
      boots: '#1f242d',
      metal: '#cbd5e1',
    },
  },
  {
    id: 'tanisha-rahman',
    name: 'তানিশা রহমান',
    englishName: 'Tanisha Rahman',
    gender: 'female',
    role: 'জ্যোতির্বিদ · Astronomer',
    personality: 'গোধূলি ও তারার জ্যামিতিতে অভ্যস্ত, ধীরস্থির ও বুদ্ধিদীপ্ত পথিক।',
    hairStyle: 'twin-buns',
    outfitStyle: 'star-cape',
    accessoryStyle: 'compass-core',
    palette: {
      skin: '#f0c8b0',
      hair: '#171929',
      eye: '#4b3b75',
      primary: '#263156',
      secondary: '#dce5f2',
      accent: '#4fd1c5',
      trousers: '#1d2236',
      boots: '#24293d',
      metal: '#e2e8f0',
    },
  },
  {
    id: 'soumyajit-basu',
    name: 'সৌম্যজিৎ বসু',
    englishName: 'Soumyajit Basu',
    gender: 'male',
    role: 'স্থপতি · Restorer',
    personality: 'পাথরের কারুকাজ ও জ্যামিতিক নকশার সূক্ষ্ম ইঙ্গিত মুহূর্তেই ধরে ফেলেন।',
    hairStyle: 'beanie-fade',
    outfitStyle: 'craft-jacket',
    accessoryStyle: 'draft-case',
    hasBeard: true,
    palette: {
      skin: '#d19874',
      hair: '#241b17',
      eye: '#4a3525',
      primary: '#3a3f4a',
      secondary: '#d47f35',
      accent: '#eab308',
      trousers: '#24272e',
      boots: '#33221a',
      metal: '#c8a055',
    },
  },
];

export function getCharacterById(id: string): CharacterDefinition {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}
