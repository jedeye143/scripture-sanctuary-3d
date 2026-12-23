export type BookWorldBiome =
  | 'eden_garden'
  | 'desert_exodus'
  | 'tabernacle_camp'
  | 'wilderness_canyon'
  | 'canaan_fortress'
  | 'wheat_meadow'
  | 'jerusalem_temple'
  | 'mountain_psalms'
  | 'wisdom_cloister'
  | 'sea_coast'
  | 'babylon_palace'
  | 'roman_forum'
  | 'night_vision'
  | 'new_jerusalem';

export type BookWorldTreeStyle =
  | 'olive'
  | 'cypress'
  | 'palm'
  | 'blossom'
  | 'cedar'
  | 'none';

export type BookWorldParticles =
  | 'pollen'
  | 'dust'
  | 'embers'
  | 'stars'
  | 'mist'
  | 'petals';

export interface BookWorldDiscovery {
  id: string;
  title: string;
  reference: string;
  chapter: number;
  verse: number;
  summary: string;
  position: [number, number, number];
}

export interface BookWorldPalette {
  horizon: string;
  mid: string;
  zenith: string;
  sunColor: string;
  fogColor: string;
  groundColor: string;
  pathColor: string;
  accentColor: string;
  hillColor: string;
}

export interface BookWorldConfig {
  osis: string;
  name: string;
  testament: 'OT' | 'NT';
  category: string;
  worldTitle: string;
  subtitle: string;
  description: string;
  biome: BookWorldBiome;
  palette: BookWorldPalette;
  treeStyle: BookWorldTreeStyle;
  particles: BookWorldParticles;
  hasWater: boolean;
  waterColor: string;
  isSymbolicTheme?: boolean;
  discoveries: BookWorldDiscovery[];
}

const BIOME_PALETTES: Record<BookWorldBiome, BookWorldPalette> = {
  eden_garden: {
    horizon: '#fce0aa',
    mid: '#c2dbd9',
    zenith: '#689dc7',
    sunColor: '#fff2c2',
    fogColor: '#e6dfc1',
    groundColor: '#3f6b34',
    pathColor: '#d9ccb2',
    accentColor: '#c9a252',
    hillColor: '#567848',
  },
  desert_exodus: {
    horizon: '#f5b878',
    mid: '#e69f68',
    zenith: '#5f6f9c',
    sunColor: '#ffd996',
    fogColor: '#dfbe95',
    groundColor: '#c99c62',
    pathColor: '#b5864c',
    accentColor: '#d6a44e',
    hillColor: '#a67442',
  },
  tabernacle_camp: {
    horizon: '#f7d59c',
    mid: '#d9c4a6',
    zenith: '#718fb8',
    sunColor: '#ffe7b3',
    fogColor: '#dfcfa9',
    groundColor: '#b99b6a',
    pathColor: '#d8c8aa',
    accentColor: '#d4af5c',
    hillColor: '#987c52',
  },
  wilderness_canyon: {
    horizon: '#e8a87c',
    mid: '#c68a6e',
    zenith: '#4c5f8a',
    sunColor: '#ffc888',
    fogColor: '#cda98e',
    groundColor: '#a86e4c',
    pathColor: '#8d5a3b',
    accentColor: '#d99e4c',
    hillColor: '#7c4c34',
  },
  canaan_fortress: {
    horizon: '#f2cfa0',
    mid: '#b8cbe0',
    zenith: '#5b82ab',
    sunColor: '#ffe8ba',
    fogColor: '#d8cdb8',
    groundColor: '#8a8652',
    pathColor: '#cbbba0',
    accentColor: '#c99f4f',
    hillColor: '#6f7348',
  },
  wheat_meadow: {
    horizon: '#fae2a5',
    mid: '#cddce0',
    zenith: '#6694ba',
    sunColor: '#fff0bd',
    fogColor: '#e5d8b5',
    groundColor: '#9a8c44',
    pathColor: '#d6c298',
    accentColor: '#d9b14e',
    hillColor: '#7d7a3c',
  },
  jerusalem_temple: {
    horizon: '#f8dca8',
    mid: '#c4d2e3',
    zenith: '#587da6',
    sunColor: '#fff0c4',
    fogColor: '#dfd4bf',
    groundColor: '#c9bea7',
    pathColor: '#e2d7c2',
    accentColor: '#d4af5c',
    hillColor: '#8c8369',
  },
  mountain_psalms: {
    horizon: '#f5dec2',
    mid: '#a8c4d9',
    zenith: '#4b739e',
    sunColor: '#fff4d4',
    fogColor: '#cdd9e0',
    groundColor: '#486e42',
    pathColor: '#c9c2b2',
    accentColor: '#d4b264',
    hillColor: '#546b7d',
  },
  wisdom_cloister: {
    horizon: '#f5d9aa',
    mid: '#c9d6e0',
    zenith: '#5e84a8',
    sunColor: '#ffedc0',
    fogColor: '#dfd5c3',
    groundColor: '#6c7c54',
    pathColor: '#ded3bd',
    accentColor: '#cfa552',
    hillColor: '#687358',
  },
  sea_coast: {
    horizon: '#fae0b0',
    mid: '#9ec9d9',
    zenith: '#3e77a6',
    sunColor: '#fff2cc',
    fogColor: '#c9dce3',
    groundColor: '#c9b892',
    pathColor: '#b39f78',
    accentColor: '#7bb5cc',
    hillColor: '#698591',
  },
  babylon_palace: {
    horizon: '#d98f64',
    mid: '#4d5787',
    zenith: '#1d274d',
    sunColor: '#ffb969',
    fogColor: '#4c4868',
    groundColor: '#47435c',
    pathColor: '#b39456',
    accentColor: '#3a79c2',
    hillColor: '#2e314c',
  },
  roman_forum: {
    horizon: '#f5d2a4',
    mid: '#b8c8db',
    zenith: '#5579a1',
    sunColor: '#ffe9b8',
    fogColor: '#ddd0bc',
    groundColor: '#b8ab95',
    pathColor: '#d9cbb3',
    accentColor: '#b86246',
    hillColor: '#787e64',
  },
  night_vision: {
    horizon: '#3e4473',
    mid: '#20264a',
    zenith: '#0c1026',
    sunColor: '#f5dfa0',
    fogColor: '#23284a',
    groundColor: '#1d2238',
    pathColor: '#6a6f8f',
    accentColor: '#e0bf6a',
    hillColor: '#161a30',
  },
  new_jerusalem: {
    horizon: '#ffe5ba',
    mid: '#e6c8d8',
    zenith: '#5c78ad',
    sunColor: '#fff7de',
    fogColor: '#ebd9d6',
    groundColor: '#cfc4b2',
    pathColor: '#f2e8cf',
    accentColor: '#f0cf78',
    hillColor: '#9e97ad',
  },
};

function makeSeededDiscoveries(
  osis: string,
  d1: [string, string, number, number, string],
  d2: [string, string, number, number, string],
  d3: [string, string, number, number, string],
): BookWorldDiscovery[] {
  return [
    {
      id: `${osis}:d1`,
      title: d1[0],
      reference: d1[1],
      chapter: d1[2],
      verse: d1[3],
      summary: d1[4],
      position: [-4.8, 0, -2.5],
    },
    {
      id: `${osis}:d2`,
      title: d2[0],
      reference: d2[1],
      chapter: d2[2],
      verse: d2[3],
      summary: d2[4],
      position: [0, 0, -7.8],
    },
    {
      id: `${osis}:d3`,
      title: d3[0],
      reference: d3[1],
      chapter: d3[2],
      verse: d3[3],
      summary: d3[4],
      position: [4.8, 0, -2.5],
    },
  ];
}

interface RawBookWorldSeed {
  osis: string;
  name: string;
  testament: 'OT' | 'NT';
  category: string;
  worldTitle: string;
  subtitle: string;
  description: string;
  biome: BookWorldBiome;
  treeStyle: BookWorldTreeStyle;
  particles: BookWorldParticles;
  hasWater: boolean;
  waterColor?: string;
  isSymbolicTheme?: boolean;
  d: [
    [string, string, number, number, string],
    [string, string, number, number, string],
    [string, string, number, number, string],
  ];
}

const RAW_WORLD_SEEDS: RawBookWorldSeed[] = [
  // === PENTATEUCH ===
  {
    osis: 'Gen', name: 'Genesis', testament: 'OT', category: 'Law',
    worldTitle: 'Eden & The Patriarchal Lands',
    subtitle: 'Creation, the River of Eden & Promise',
    description: 'Walk beneath the Tree of Life beside the flowing river of Eden as dawn breaks over the lands of Creation and the patriarchs.',
    biome: 'eden_garden', treeStyle: 'blossom', particles: 'pollen', hasWater: true, waterColor: '#4fa3a8',
    d: [
      ['The Creation Dawn', 'Genesis 1:1–3', 1, 1, 'In the beginning God created the heaven and the earth, and said, Let there be light.'],
      ['The Tree of Life', 'Genesis 2:8–9', 2, 8, 'The Lord God planted a garden eastward in Eden, with the tree of life in the midst of the garden.'],
      ['Promise to Abraham', 'Genesis 12:1–3', 12, 1, 'God called Abram out toward a land of promise where all families of the earth would be blessed.'],
    ],
  },
  {
    osis: 'Exod', name: 'Exodus', testament: 'OT', category: 'Law',
    worldTitle: 'Mount Sinai & The Wilderness Road',
    subtitle: 'Deliverance, Red Sea & Covenant Fire',
    description: 'Sunlit sandstone cliffs rise above golden desert dunes marking Israel’s deliverance from Egypt and the covenant given at Sinai.',
    biome: 'desert_exodus', treeStyle: 'palm', particles: 'dust', hasWater: true, waterColor: '#3a7a8f',
    d: [
      ['The Burning Bush', 'Exodus 3:2–6', 3, 2, 'The angel of the Lord appeared to Moses in a flame of fire out of the midst of a bush.'],
      ['Crossing the Red Sea', 'Exodus 14:21–22', 14, 21, 'Moses stretched out his hand over the sea, and Israel walked through on dry ground.'],
      ['Mount Sinai Covenant', 'Exodus 19:18–20', 19, 18, 'The Lord descended upon Mount Sinai in fire, giving His law to His redeemed people.'],
    ],
  },
  {
    osis: 'Lev', name: 'Leviticus', testament: 'OT', category: 'Law',
    worldTitle: 'The Tabernacle Courtyard',
    subtitle: 'Sanctuary, Holiness & Sacred Order',
    description: 'An ordered camp of linen tents surrounding the central Tabernacle enclosure evokes the priestly liturgy and holiness of God.',
    biome: 'tabernacle_camp', treeStyle: 'palm', particles: 'embers', hasWater: false,
    d: [
      ['The Tent of Meeting', 'Leviticus 1:1–2', 1, 1, 'The Lord called unto Moses and spoke to him out of the tabernacle of the congregation.'],
      ['Call to Holiness', 'Leviticus 19:2', 19, 2, 'Ye shall be holy: for I the Lord your God am holy.'],
      ['Year of Jubilee', 'Leviticus 25:10', 25, 10, 'Proclaim liberty throughout all the land unto all the inhabitants thereof.'],
    ],
  },
  {
    osis: 'Num', name: 'Numbers', testament: 'OT', category: 'Law',
    worldTitle: 'Camps of the Wilderness',
    subtitle: 'Desert Journey & Pillar of Cloud',
    description: 'Ochre canyon ridges frame the winding wilderness trail where the twelve tribes traveled beneath God’s guiding presence.',
    biome: 'wilderness_canyon', treeStyle: 'palm', particles: 'dust', hasWater: false,
    d: [
      ['The Priestly Blessing', 'Numbers 6:24–26', 6, 24, 'The Lord bless thee, and keep thee: the Lord make his face shine upon thee.'],
      ['Guiding Pillar', 'Numbers 9:15–17', 9, 15, 'By day the cloud covered the tabernacle, and at night it appeared like fire.'],
      ['Water from the Rock', 'Numbers 20:11', 20, 11, 'Water came out abundantly for the congregation in the wilderness.'],
    ],
  },
  {
    osis: 'Deut', name: 'Deuteronomy', testament: 'OT', category: 'Law',
    worldTitle: 'Plains of Moab & Mount Nebo',
    subtitle: 'Renewed Covenant Before the Jordan',
    description: 'High overlooking terraces above the Jordan valley recall Moses’ farewell sermons encouraging Israel to love and obey God.',
    biome: 'mountain_psalms', treeStyle: 'olive', particles: 'dust', hasWater: true, waterColor: '#4c8fa6',
    d: [
      ['The Shema', 'Deuteronomy 6:4–5', 6, 4, 'Hear, O Israel: The Lord our God is one Lord: and thou shalt love Him with all thine heart.'],
      ['Choose Life', 'Deuteronomy 30:19', 30, 19, 'I have set before you life and death, blessing and cursing: therefore choose life.'],
      ['View from Mount Nebo', 'Deuteronomy 34:1–4', 34, 1, 'Moses looked across the plains of Moab upon the land promised to Abraham, Isaac, and Jacob.'],
    ],
  },
  // === HISTORICAL BOOKS ===
  {
    osis: 'Josh', name: 'Joshua', testament: 'OT', category: 'History',
    worldTitle: 'Canaan Hills & Walls of Jericho',
    subtitle: 'Crossing the Jordan & Inheritance',
    description: 'Limestone ramparts and terraced olive hills frame the entrance into Canaan as Israel remembers God’s faithfulness.',
    biome: 'canaan_fortress', treeStyle: 'olive', particles: 'dust', hasWater: true, waterColor: '#4a8594',
    d: [
      ['Be Strong & Courageous', 'Joshua 1:9', 1, 9, 'Be strong and of a good courage; the Lord thy God is with thee whithersoever thou goest.'],
      ['Crossing the Jordan', 'Joshua 3:17', 3, 17, 'The priests bearing the ark stood firm while all Israel passed over on dry ground.'],
      ['As For Me and My House', 'Joshua 24:15', 24, 15, 'Choose you this day whom ye will serve; as for me and my house, we will serve the Lord.'],
    ],
  },
  {
    osis: 'Judg', name: 'Judges', testament: 'OT', category: 'History',
    worldTitle: 'Highland Villages of Israel',
    subtitle: 'Cycles of Mercy & Deliverance',
    description: 'Walled hilltop settlements and rugged terraces reflect the turbulent era when judges arose to rescue the tribes.',
    biome: 'canaan_fortress', treeStyle: 'olive', particles: 'dust', hasWater: false,
    d: [
      ['Deborah’s Song', 'Judges 5:3', 5, 3, 'Hear, O ye kings; I will sing praise to the Lord God of Israel.'],
      ['Gideon’s Call', 'Judges 6:12–14', 6, 12, 'The Lord is with thee, thou mighty man of valour.'],
      ['Strength Restored', 'Judges 16:28', 16, 28, 'Samson called unto the Lord to remember him once more.'],
    ],
  },
  {
    osis: 'Ruth', name: 'Ruth', testament: 'OT', category: 'History',
    worldTitle: 'Wheat Fields of Bethlehem',
    subtitle: 'Loyal Love & Barley Harvest',
    description: 'Sun-drenched golden grain fields beneath a tranquil Judean sky tell the story of Ruth’s steadfast devotion and redemption.',
    biome: 'wheat_meadow', treeStyle: 'olive', particles: 'pollen', hasWater: false,
    d: [
      ['Where You Go I Will Go', 'Ruth 1:16', 1, 16, 'Thy people shall be my people, and thy God my God.'],
      ['Gleaning in the Field', 'Ruth 2:12', 2, 12, 'A full reward be given thee of the Lord God of Israel, under whose wings thou art come to trust.'],
      ['A Redeemer in Bethlehem', 'Ruth 4:14', 4, 14, 'Blessed be the Lord, which hath not left thee this day without a kinsman.'],
    ],
  },
  {
    osis: '1Sam', name: '1 Samuel', testament: 'OT', category: 'History',
    worldTitle: 'Shiloh & Valley of Elah',
    subtitle: 'Prophets, Shepherds & First Kings',
    description: 'Open Judean hills and stone watchtowers trace the call of Samuel and the anointing of the shepherd boy David.',
    biome: 'canaan_fortress', treeStyle: 'olive', particles: 'dust', hasWater: true, waterColor: '#568591',
    d: [
      ['Speak, Lord', '1 Samuel 3:9–10', 3, 9, 'Speak, Lord; for thy servant heareth.'],
      ['The Heart Matters', '1 Samuel 16:7', 16, 7, 'Man looketh on the outward appearance, but the Lord looketh on the heart.'],
      ['Battle of Elah', '1 Samuel 17:45', 17, 45, 'I come to thee in the name of the Lord of hosts.'],
    ],
  },
  {
    osis: '2Sam', name: '2 Samuel', testament: 'OT', category: 'History',
    worldTitle: 'City of David in Jerusalem',
    subtitle: 'The Throne & Everlasting Covenant',
    description: 'Stepped white-gold limestone terraces overlooking the hills of Zion recall the establishment of David’s kingdom.',
    biome: 'jerusalem_temple', treeStyle: 'cypress', particles: 'pollen', hasWater: false,
    d: [
      ['The Ark Enters Zion', '2 Samuel 6:14–15', 6, 14, 'David and all the house of Israel brought up the ark with shouting and the sound of the trumpet.'],
      ['Covenant with David', '2 Samuel 7:16', 7, 16, 'Thine house and thy kingdom shall be established for ever before thee.'],
      ['David’s Song of Praise', '2 Samuel 22:2–3', 22, 2, 'The Lord is my rock, and my fortress, and my deliverer.'],
    ],
  },
  {
    osis: '1Kgs', name: '1 Kings', testament: 'OT', category: 'History',
    worldTitle: 'Solomon’s Golden Temple Court',
    subtitle: 'Wisdom, Cedars & Mount Carmel',
    description: 'Grand pillared courts of warm limestone and gilded bronze evoke the temple built in Jerusalem and Elijah’s witness.',
    biome: 'jerusalem_temple', treeStyle: 'cedar', particles: 'pollen', hasWater: false,
    d: [
      ['Prayer for Wisdom', '1 Kings 3:9', 3, 9, 'Give therefore thy servant an understanding heart to judge thy people.'],
      ['Dedication of the Temple', '1 Kings 8:27', 8, 27, 'The heaven and heaven of heavens cannot contain thee.'],
      ['Still Small Voice', '1 Kings 19:12', 19, 12, 'And after the fire a still small voice.'],
    ],
  },
  {
    osis: '2Kgs', name: '2 Kings', testament: 'OT', category: 'History',
    worldTitle: 'Samaria & The Jordan Prophetic Way',
    subtitle: 'Prophets, Kings & Exile Warnings',
    description: 'Fortified ridge walls and quiet olive valleys frame the ministries of Elisha and the dramatic final days of the kingdoms.',
    biome: 'canaan_fortress', treeStyle: 'cypress', particles: 'embers', hasWater: true, waterColor: '#4c8091',
    d: [
      ['Chariots of Fire', '2 Kings 2:11', 2, 11, 'Elijah went up by a whirlwind into heaven.'],
      ['Those With Us Are More', '2 Kings 6:16–17', 6, 16, 'They that be with us are more than they that be with them.'],
      ['Book of the Law Found', '2 Kings 22:8–11', 22, 8, 'Josiah tore his clothes when hearing the forgotten words of the law.'],
    ],
  },
  {
    osis: '1Chr', name: '1 Chronicles', testament: 'OT', category: 'History',
    worldTitle: 'Courts of Praise in Jerusalem',
    subtitle: 'Lineage, Worship & Preparation',
    description: 'Sunlit temple colonnades celebrate God’s covenant faithfulness through every generation leading to David’s choirs.',
    biome: 'jerusalem_temple', treeStyle: 'cypress', particles: 'pollen', hasWater: false,
    d: [
      ['Give Thanks to the Lord', '1 Chronicles 16:34', 16, 34, 'O give thanks unto the Lord; for he is good; for his mercy endureth for ever.'],
      ['Seek His Strength', '1 Chronicles 16:11', 16, 11, 'Seek the Lord and his strength, seek his face continually.'],
      ['David’s Doxology', '1 Chronicles 29:11', 29, 11, 'Thine, O Lord, is the greatness, and the power, and the glory.'],
    ],
  },
  {
    osis: '2Chr', name: '2 Chronicles', testament: 'OT', category: 'History',
    worldTitle: 'Terraces of the House of Prayer',
    subtitle: 'Revival, Repentance & Hope',
    description: 'Golden-trimmed sanctuary arches bathed in warm sunrise honor the faithful kings and prayers of Judah.',
    biome: 'jerusalem_temple', treeStyle: 'cedar', particles: 'pollen', hasWater: false,
    d: [
      ['If My People Pray', '2 Chronicles 7:14', 7, 14, 'If my people shall humble themselves and pray, I will hear from heaven and heal their land.'],
      ['The Battle Is the Lord’s', '2 Chronicles 20:15', 20, 15, 'Be not afraid nor dismayed; for the battle is not yours, but God’s.'],
      ['Decree of Restoration', '2 Chronicles 36:23', 36, 23, 'The Lord charged Cyrus to build Him an house in Jerusalem.'],
    ],
  },
  {
    osis: 'Ezra', name: 'Ezra', testament: 'OT', category: 'History',
    worldTitle: 'Rebuilt Foundations of Zion',
    subtitle: 'Return from Exile & Renewal',
    description: 'Freshly dressed limestone blocks and timber cranes reflect the joyous rebuilding of the temple altar and walls.',
    biome: 'jerusalem_temple', treeStyle: 'olive', particles: 'dust', hasWater: false,
    d: [
      ['Return to Jerusalem', 'Ezra 1:3', 1, 3, 'Go up to Jerusalem, which is in Judah, and build the house of the Lord.'],
      ['Foundation Laid', 'Ezra 3:11', 3, 11, 'They sang together praising and giving thanks because the foundation was laid.'],
      ['Heart Set on the Law', 'Ezra 7:10', 7, 10, 'Ezra prepared his heart to seek the law of the Lord, and to do it.'],
    ],
  },
  {
    osis: 'Neh', name: 'Nehemiah', testament: 'OT', category: 'History',
    worldTitle: 'Restored Gates of Jerusalem',
    subtitle: 'Rebuilding Walls & Faith',
    description: 'Sturdy watchtowers and arched stone gates surround the courtyard where the people gathered to hear Scripture read aloud.',
    biome: 'canaan_fortress', treeStyle: 'cypress', particles: 'dust', hasWater: false,
    d: [
      ['Prayer for the City', 'Nehemiah 1:4–5', 1, 4, 'Nehemiah wept and prayed before the God of heaven for the remnant in Jerusalem.'],
      ['Walls Completed', 'Nehemiah 6:15–16', 6, 15, 'This work was wrought of our God.'],
      ['Joy of the Lord', 'Nehemiah 8:10', 8, 10, 'The joy of the Lord is your strength.'],
    ],
  },
  {
    osis: 'Esth', name: 'Esther', testament: 'OT', category: 'History',
    worldTitle: 'Royal Courts of Susa',
    subtitle: 'Providence & Courage in Exile',
    description: 'Lapis-blue pillars, golden courtyards, and lush terrace gardens evoke the Persian palace where Esther stood for her people.',
    biome: 'babylon_palace', treeStyle: 'palm', particles: 'embers', hasWater: true, waterColor: '#3b748f',
    d: [
      ['For Such a Time', 'Esther 4:14', 4, 14, 'Who knoweth whether thou art come to the kingdom for such a time as this?'],
      ['If I Perish, I Perish', 'Esther 4:16', 4, 16, 'Gather all the Jews and fast for me; then I will go in unto the king.'],
      ['Deliverance Celebrated', 'Esther 9:22', 9, 22, 'Days of feasting and joy, turned from sorrow into gladness.'],
    ],
  },
  // === WISDOM & POETRY ===
  {
    osis: 'Job', name: 'Job', testament: 'OT', category: 'Poetry',
    worldTitle: 'Windswept Plains of Uz',
    subtitle: 'Suffering, Faith & Creation’s Voice',
    description: 'Beneath vast twilight peaks and starlit horizons, this contemplative expanse echoes Job’s endurance and God’s whirlwind answer.',
    biome: 'wilderness_canyon', treeStyle: 'none', particles: 'stars', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Unwavering Worship', 'Job 1:21', 1, 21, 'The Lord gave, and the Lord hath taken away; blessed be the name of the Lord.'],
      ['My Redeemer Lives', 'Job 19:25', 19, 25, 'For I know that my redeemer liveth, and shall stand at the latter day upon the earth.'],
      ['Voice from the Whirlwind', 'Job 38:4', 38, 4, 'Where wast thou when I laid the foundations of the earth?'],
    ],
  },
  {
    osis: 'Ps', name: 'Psalms', testament: 'OT', category: 'Poetry',
    worldTitle: 'Green Pastures & Still Waters',
    subtitle: 'Songs, Prayers & Peaceful Peaks',
    description: 'A serene symbolic meadow ringed by misty sapphire mountains and quiet reflective waters inspired by the hymns of Israel.',
    biome: 'mountain_psalms', treeStyle: 'cypress', particles: 'mist', hasWater: true, waterColor: '#488da8', isSymbolicTheme: true,
    d: [
      ['The Good Shepherd', 'Psalm 23:1–3', 23, 1, 'The Lord is my shepherd; he leadeth me beside the still waters.'],
      ['Heavens Declare Glory', 'Psalm 19:1', 19, 1, 'The heavens declare the glory of God; and the firmament sheweth his handywork.'],
      ['Lamp Unto My Feet', 'Psalm 119:105', 119, 105, 'Thy word is a lamp unto my feet, and a light unto my path.'],
    ],
  },
  {
    osis: 'Prov', name: 'Proverbs', testament: 'OT', category: 'Poetry',
    worldTitle: 'The Courtyard of Wisdom',
    subtitle: 'Discernment, Peace & Counsel',
    description: 'A classical marble cloister shaded by olive trees and reflecting pools symbolizing wisdom’s call to walk uprightly.',
    biome: 'wisdom_cloister', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#5094a0', isSymbolicTheme: true,
    d: [
      ['Trust in the Lord', 'Proverbs 3:5–6', 3, 5, 'Trust in the Lord with all thine heart; and he shall direct thy paths.'],
      ['Tree of Life', 'Proverbs 3:18', 3, 18, 'She is a tree of life to them that lay hold upon her.'],
      ['Guard Your Heart', 'Proverbs 4:23', 4, 23, 'Keep thy heart with all diligence; for out of it are the issues of life.'],
    ],
  },
  {
    osis: 'Eccl', name: 'Ecclesiastes', testament: 'OT', category: 'Poetry',
    worldTitle: 'Garden of Appointed Seasons',
    subtitle: 'Reflection, Time & Eternity',
    description: 'A quiet sandstone terrace overlooking rolling golden fields invites reflection on life’s fleeting vapor and enduring meaning.',
    biome: 'wheat_meadow', treeStyle: 'cypress', particles: 'mist', hasWater: false, isSymbolicTheme: true,
    d: [
      ['A Time to Every Purpose', 'Ecclesiastes 3:1', 3, 1, 'To every thing there is a season, and a time to every purpose under the heaven.'],
      ['Eternity in the Heart', 'Ecclesiastes 3:11', 3, 11, 'He hath made every thing beautiful in his time.'],
      ['Conclusion of the Matter', 'Ecclesiastes 12:13', 12, 13, 'Fear God, and keep his commandments: for this is the whole duty of man.'],
    ],
  },
  {
    osis: 'Song', name: 'Song of Solomon', testament: 'OT', category: 'Poetry',
    worldTitle: 'The Blossom Courtyard',
    subtitle: 'Love, Springtime & Devotion',
    description: 'Fragrant almond blossoms, warm morning sunlight, and garden pools embody the poetic imagery of love and renewal.',
    biome: 'eden_garden', treeStyle: 'blossom', particles: 'petals', hasWater: true, waterColor: '#5aa6ab', isSymbolicTheme: true,
    d: [
      ['Winter Is Past', 'Song of Solomon 2:11–12', 2, 11, 'The flowers appear on the earth; the time of the singing of birds is come.'],
      ['Beloved’s Song', 'Song of Solomon 6:3', 6, 3, 'I am my beloved’s, and my beloved is mine.'],
      ['Seal Upon the Heart', 'Song of Solomon 8:6–7', 8, 6, 'Many waters cannot quench love, neither can the floods drown it.'],
    ],
  },
  // === MAJOR PROPHETS ===
  {
    osis: 'Isa', name: 'Isaiah', testament: 'OT', category: 'Major Prophets',
    worldTitle: 'High Sanctuaries of Zion',
    subtitle: 'Holiness, Comfort & Coming Light',
    description: 'Sunlit limestone arches and luminous skies frame Isaiah’s visions of God’s majesty, redemption, and future peace.',
    biome: 'jerusalem_temple', treeStyle: 'cedar', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Here Am I, Send Me', 'Isaiah 6:8', 6, 8, 'I heard the voice of the Lord saying, Whom shall I send? Then said I, Here am I.'],
      ['Wings Like Eagles', 'Isaiah 40:31', 40, 31, 'They that wait upon the Lord shall renew their strength.'],
      ['The Suffering Servant', 'Isaiah 53:5', 53, 5, 'He was wounded for our transgressions; with his stripes we are healed.'],
    ],
  },
  {
    osis: 'Jer', name: 'Jeremiah', testament: 'OT', category: 'Major Prophets',
    worldTitle: 'Watchman’s Wall of Judah',
    subtitle: 'Lament, Endurance & New Covenant',
    description: 'Ancient stone bastions under amber dusk skies recall Jeremiah’s steadfast voice and promise of a renewed covenant heart.',
    biome: 'canaan_fortress', treeStyle: 'olive', particles: 'embers', hasWater: false,
    d: [
      ['Known Before Birth', 'Jeremiah 1:5', 1, 5, 'Before I formed thee in the belly I knew thee.'],
      ['Plans for Hope', 'Jeremiah 29:11', 29, 11, 'Thoughts of peace, and not of evil, to give you an expected end.'],
      ['The New Covenant', 'Jeremiah 31:31–33', 31, 31, 'I will put my law in their inward parts, and write it in their hearts.'],
    ],
  },
  {
    osis: 'Lam', name: 'Lamentations', testament: 'OT', category: 'Major Prophets',
    worldTitle: 'Dusk Over the Quiet Ruin',
    subtitle: 'Grief, Memory & Morning Mercies',
    description: 'Beneath a deep starlit horizon, warm bronze lanterns symbolize God’s enduring compassions amid seasons of sorrow.',
    biome: 'night_vision', treeStyle: 'cypress', particles: 'embers', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Great Is Thy Faithfulness', 'Lamentations 3:22–23', 3, 22, 'His compassions fail not. They are new every morning.'],
      ['The Lord Is My Portion', 'Lamentations 3:24', 3, 24, 'The Lord is my portion, saith my soul; therefore will I hope in him.'],
      ['Renew Our Days', 'Lamentations 5:21', 5, 21, 'Turn thou us unto thee, O Lord, and we shall be turned.'],
    ],
  },
  {
    osis: 'Ezek', name: 'Ezekiel', testament: 'OT', category: 'Major Prophets',
    worldTitle: 'River Chebar & Visionary Courts',
    subtitle: 'Glory, Renewal & Living Waters',
    description: 'Reflective twilight waters and glowing gilded pillars evoke Ezekiel’s sweeping visions of restoration and life.',
    biome: 'night_vision', treeStyle: 'cedar', particles: 'stars', hasWater: true, waterColor: '#3f7696', isSymbolicTheme: true,
    d: [
      ['By the River Chebar', 'Ezekiel 1:1', 1, 1, 'The heavens were opened, and I saw visions of God.'],
      ['A New Heart', 'Ezekiel 36:26', 36, 26, 'A new heart also will I give you, and a new spirit will I put within you.'],
      ['Living River of Healing', 'Ezekiel 47:9', 47, 9, 'Everything shall live whither the river cometh.'],
    ],
  },
  {
    osis: 'Dan', name: 'Daniel', testament: 'OT', category: 'Major Prophets',
    worldTitle: 'Royal Courts of Babylon',
    subtitle: 'Courage, Lions & Eternal Kingdom',
    description: 'Monumental lapis-blue and gold ziggurat gates under a dramatic twilight sky reflect Babylon’s palace and Daniel’s visions.',
    biome: 'babylon_palace', treeStyle: 'palm', particles: 'embers', hasWater: true, waterColor: '#36688f',
    d: [
      ['Resolved in Heart', 'Daniel 1:8', 1, 8, 'Daniel purposed in his heart that he would not defile himself.'],
      ['Faith in the Fire', 'Daniel 3:17–18', 3, 17, 'Our God whom we serve is able to deliver us from the burning fiery furnace.'],
      ['Everlasting Dominion', 'Daniel 7:13–14', 7, 13, 'His dominion is an everlasting dominion, which shall not pass away.'],
    ],
  },
  // === MINOR PROPHETS ===
  {
    osis: 'Hos', name: 'Hosea', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Dew Upon the Olive Valley',
    subtitle: 'Steadfast Love & Return',
    description: 'Soft dawn light across terraced vineyards and olive groves depicts Hosea’s plea to return to God’s unfailing mercy.',
    biome: 'wheat_meadow', treeStyle: 'olive', particles: 'mist', hasWater: false, isSymbolicTheme: true,
    d: [
      ['I Desire Mercy', 'Hosea 6:6', 6, 6, 'I desired mercy, and not sacrifice; and the knowledge of God.'],
      ['Sow Righteousness', 'Hosea 10:12', 10, 12, 'Break up your fallow ground: for it is time to seek the Lord.'],
      ['Healing Love', 'Hosea 14:4–5', 14, 4, 'I will love them freely; I will be as the dew unto Israel.'],
    ],
  },
  {
    osis: 'Joel', name: 'Joel', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Hills of the Dawn Promise',
    subtitle: 'Repentance & Outpoured Spirit',
    description: 'Golden amber horizons above quiet hillsides reflect Joel’s call to return to God and await the Spirit’s renewal.',
    biome: 'desert_exodus', treeStyle: 'olive', particles: 'embers', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Rend Your Heart', 'Joel 2:13', 2, 13, 'Turn unto the Lord your God: for he is gracious and merciful.'],
      ['Spirit Poured Out', 'Joel 2:28', 2, 28, 'I will pour out my spirit upon all flesh.'],
      ['Refuge for His People', 'Joel 3:16', 3, 16, 'The Lord will be the hope of his people.'],
    ],
  },
  {
    osis: 'Amos', name: 'Amos', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Shepherd’s Ridge of Tekoa',
    subtitle: 'Justice Rolling Like Waters',
    description: 'High highland meadows overlooking a rushing river embody Amos’s call for true justice and righteousness.',
    biome: 'mountain_psalms', treeStyle: 'olive', particles: 'mist', hasWater: true, waterColor: '#4c8ca6',
    d: [
      ['Seek Me and Live', 'Amos 5:4', 5, 4, 'For thus saith the Lord unto the house of Israel, Seek ye me, and ye shall live.'],
      ['Waters of Justice', 'Amos 5:24', 5, 24, 'Let judgment run down as waters, and righteousness as a mighty stream.'],
      ['Restored Vineyards', 'Amos 9:14', 9, 14, 'They shall build the waste cities, and inhabit them.'],
    ],
  },
  {
    osis: 'Obad', name: 'Obadiah', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Clefts of the Red Canyon',
    subtitle: 'Humble Strength & Sovereignty',
    description: 'Towering terracotta cliffs echo the high rock fortresses warned in Obadiah’s brief proclamation of God’s rule.',
    biome: 'wilderness_canyon', treeStyle: 'none', particles: 'dust', hasWater: false,
    d: [
      ['Pride Humbled', 'Obadiah 1:3–4', 1, 3, 'Though thou exalt thyself as the eagle, thence will I bring thee down.'],
      ['Day of the Lord', 'Obadiah 1:15', 1, 15, 'As thou hast done, it shall be done unto thee.'],
      ['The Kingdom Is the Lord’s', 'Obadiah 1:21', 1, 21, 'And the kingdom shall be the Lord’s.'],
    ],
  },
  {
    osis: 'Jonah', name: 'Jonah', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Harbor & Sea of Nineveh',
    subtitle: 'Reluctance, Storms & Wide Mercy',
    description: 'Rolling turquoise seas, a wooden pier, and warm coastal cliffs trace Jonah’s voyage and God’s compassion for Nineveh.',
    biome: 'sea_coast', treeStyle: 'palm', particles: 'mist', hasWater: true, waterColor: '#2e6f8c',
    d: [
      ['Salvation Is of the Lord', 'Jonah 2:9', 2, 9, 'I will sacrifice unto thee with the voice of thanksgiving.'],
      ['Call to Nineveh', 'Jonah 3:5', 3, 5, 'The people of Nineveh believed God and turned from their evil way.'],
      ['God’s Compassion', 'Jonah 4:11', 4, 11, 'Should not I spare Nineveh, that great city?'],
    ],
  },
  {
    osis: 'Mic', name: 'Micah', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Terraces of Bethlehem Ephratah',
    subtitle: 'Justice, Mercy & Humble Walk',
    description: 'Peaceful limestone hills overlooking wheat fields recall Micah’s promise of the humble Ruler from Bethlehem.',
    biome: 'wheat_meadow', treeStyle: 'olive', particles: 'pollen', hasWater: false,
    d: [
      ['Peace on the Hills', 'Micah 4:3', 4, 3, 'They shall beat their swords into plowshares, and their spears into pruninghooks.'],
      ['Promise of Bethlehem', 'Micah 5:2', 5, 2, 'Out of thee shall he come forth unto me that is to be ruler in Israel.'],
      ['Walk Humbly', 'Micah 6:8', 6, 8, 'To do justly, and to love mercy, and to walk humbly with thy God.'],
    ],
  },
  {
    osis: 'Nah', name: 'Nahum', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Stronghold in the Storm',
    subtitle: 'Comfort & Righteous Judgment',
    description: 'Rugged cliff bastions glowing beneath sunlit clouds reflect Nahum’s reminder that God is a refuge in trouble.',
    biome: 'wilderness_canyon', treeStyle: 'cypress', particles: 'dust', hasWater: true, waterColor: '#487685',
    d: [
      ['A Stronghold in Trouble', 'Nahum 1:7', 1, 7, 'The Lord is good, a strong hold in the day of trouble.'],
      ['Feet Bringing Peace', 'Nahum 1:15', 1, 15, 'Behold upon the mountains the feet of him that bringeth good tidings.'],
      ['Restoration of Majesty', 'Nahum 2:2', 2, 2, 'The Lord hath turned away the excellency of Jacob.'],
    ],
  },
  {
    osis: 'Hab', name: 'Habakkuk', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'The Watchtower Over the Heights',
    subtitle: 'Questions, Trust & Rejoicing',
    description: 'An elevated stone sanctuary above misty valley peaks captures Habakkuk’s quiet vigil waiting for God’s answer.',
    biome: 'mountain_psalms', treeStyle: 'cedar', particles: 'mist', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Live by Faith', 'Habakkuk 2:4', 2, 4, 'The just shall live by his faith.'],
      ['Knowledge of Glory', 'Habakkuk 2:14', 2, 14, 'The earth shall be filled with the knowledge of the glory of the Lord.'],
      ['Yet I Will Rejoice', 'Habakkuk 3:17–18', 3, 17, 'Yet I will rejoice in the Lord, I will joy in the God of my salvation.'],
    ],
  },
  {
    osis: 'Zeph', name: 'Zephaniah', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Dawn Song of the Remnant',
    subtitle: 'Purification & Rejoicing Love',
    description: 'Radiant golden sunrise over peaceful hills evokes Zephaniah’s promise of God rejoicing over His people with singing.',
    biome: 'jerusalem_temple', treeStyle: 'blossom', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Seek Righteousness', 'Zephaniah 2:3', 2, 3, 'Seek ye the Lord, all ye meek of the earth.'],
      ['A Humble People', 'Zephaniah 3:12', 3, 12, 'They shall trust in the name of the Lord.'],
      ['Mighty to Save', 'Zephaniah 3:17', 3, 17, 'He will rejoice over thee with joy; he will joy over thee with singing.'],
    ],
  },
  {
    osis: 'Hag', name: 'Haggai', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Timber & Stone of the New Temple',
    subtitle: 'Take Courage & Build',
    description: 'Warm cedar timbers and freshly cut limestone blocks echo Haggai’s encouragement to honor God’s house first.',
    biome: 'jerusalem_temple', treeStyle: 'cedar', particles: 'dust', hasWater: false,
    d: [
      ['Consider Your Ways', 'Haggai 1:7–8', 1, 7, 'Go up to the mountain, and bring wood, and build the house.'],
      ['I Am With You', 'Haggai 2:4', 2, 4, 'Be strong and work: for I am with you, saith the Lord of hosts.'],
      ['Desire of All Nations', 'Haggai 2:9', 2, 9, 'The glory of this latter house shall be greater than of the former.'],
    ],
  },
  {
    osis: 'Zech', name: 'Zechariah', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Golden Lampstand Sanctuary',
    subtitle: 'Visions of Peace & The King',
    description: 'Luminous arches and tranquil twilight lanterns reflect Zechariah’s symbolic visions of restoration and the coming King.',
    biome: 'night_vision', treeStyle: 'olive', particles: 'stars', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Not by Might', 'Zechariah 4:6', 4, 6, 'Not by might, nor by power, but by my spirit, saith the Lord of hosts.'],
      ['Lowly King', 'Zechariah 9:9', 9, 9, 'Behold, thy King cometh unto thee: he is just, and having salvation.'],
      ['Living Waters Flow', 'Zechariah 14:8', 14, 8, 'Living waters shall go out from Jerusalem.'],
    ],
  },
  {
    osis: 'Mal', name: 'Malachi', testament: 'OT', category: 'Minor Prophets',
    worldTitle: 'Sunrise of Righteousness',
    subtitle: 'Faithfulness & Dawn Promise',
    description: 'A wide golden dawn across serene stone terraces closes the Old Testament in hope for the Sun of Righteousness.',
    biome: 'jerusalem_temple', treeStyle: 'cypress', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['I Change Not', 'Malachi 3:6', 3, 6, 'For I am the Lord, I change not.'],
      ['Book of Remembrance', 'Malachi 3:16', 3, 16, 'A book of remembrance was written for them that feared the Lord.'],
      ['Sun of Righteousness', 'Malachi 4:2', 4, 2, 'Unto you that fear my name shall the Sun of righteousness arise with healing.'],
    ],
  },
  // === GOSPELS & ACTS ===
  {
    osis: 'Matt', name: 'Matthew', testament: 'NT', category: 'Gospels',
    worldTitle: 'Hills of Galilee & Bethlehem',
    subtitle: 'The Sermon, Kingdom & King',
    description: 'Sunlit grassy slopes overlooking bright Galilean hills evoke the Sermon on the Mount and the teaching of Jesus.',
    biome: 'mountain_psalms', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#4d92b0',
    d: [
      ['Blessed Are the Meek', 'Matthew 5:3–9', 5, 3, 'The Beatitudes unveil the humble heart of the kingdom of heaven.'],
      ['Light of the World', 'Matthew 5:14', 5, 14, 'Ye are the light of the world. A city that is set on an hill cannot be hid.'],
      ['The Great Commission', 'Matthew 28:18–20', 28, 18, 'Lo, I am with you alway, even unto the end of the world.'],
    ],
  },
  {
    osis: 'Mark', name: 'Mark', testament: 'NT', category: 'Gospels',
    worldTitle: 'Galilee Shore & Stone Pier',
    subtitle: 'Swift Ministry & Calmed Waves',
    description: 'Crystal coastal waters, a wooden pier, and limestone fishing shore reflect Mark’s vivid accounts along Galilee.',
    biome: 'sea_coast', treeStyle: 'olive', particles: 'mist', hasWater: true, waterColor: '#3b82a3',
    d: [
      ['Fishers of Men', 'Mark 1:17', 1, 17, 'Come ye after me, and I will make you to become fishers of men.'],
      ['Peace, Be Still', 'Mark 4:39', 4, 39, 'Jesus rebuked the wind, and there was a great calm.'],
      ['Son of Man Came to Serve', 'Mark 10:45', 10, 45, 'Not to be ministered unto, but to minister, and to give his life a ransom.'],
    ],
  },
  {
    osis: 'Luke', name: 'Luke', testament: 'NT', category: 'Gospels',
    worldTitle: 'Villages of Judea & Emmaus',
    subtitle: 'Compassion, Parables & Joy',
    description: 'Rolling golden wheat hills, olive paths, and warm lantern-lit stonework recall the road to Emmaus and Luke’s parables.',
    biome: 'wheat_meadow', treeStyle: 'blossom', particles: 'pollen', hasWater: false,
    d: [
      ['Good Tidings of Great Joy', 'Luke 2:10–11', 2, 10, 'For unto you is born this day in the city of David a Saviour.'],
      ['The Good Samaritan', 'Luke 10:33–37', 10, 33, 'Go, and do thou likewise in compassion toward every neighbor.'],
      ['Road to Emmaus', 'Luke 24:32', 24, 32, 'Did not our heart burn within us while he opened to us the scriptures?'],
    ],
  },
  {
    osis: 'John', name: 'John', testament: 'NT', category: 'Gospels',
    worldTitle: 'Sanctuary of the Living Light',
    subtitle: 'The Eternal Word & Sea of Galilee',
    description: 'Reflective blue waters bathed in luminous golden light symbolize the Eternal Word who shines in the darkness.',
    biome: 'sea_coast', treeStyle: 'blossom', particles: 'pollen', hasWater: true, waterColor: '#4893b3', isSymbolicTheme: true,
    d: [
      ['The Word Was God', 'John 1:1–5', 1, 1, 'In the beginning was the Word, and the light shineth in darkness.'],
      ['For God So Loved', 'John 3:16', 3, 16, 'God gave his only begotten Son, that whosoever believeth in him should have everlasting life.'],
      ['I Am the Way', 'John 14:6', 14, 6, 'I am the way, the truth, and the life.'],
    ],
  },
  {
    osis: 'Acts', name: 'Acts', testament: 'NT', category: 'History',
    worldTitle: 'Road from Jerusalem to Antioch',
    subtitle: 'The Spirit & Global Witness',
    description: 'Classical harbor colonnades and stone roads trace the bold journeys of the apostles carrying the gospel across nations.',
    biome: 'roman_forum', treeStyle: 'cypress', particles: 'dust', hasWater: true, waterColor: '#3f7f9e',
    d: [
      ['Power of the Spirit', 'Acts 1:8', 1, 8, 'Ye shall be witnesses unto me unto the uttermost part of the earth.'],
      ['Day of Pentecost', 'Acts 2:1–4', 2, 1, 'They were all filled with the Holy Ghost as the church was born.'],
      ['Boundless Gospel', 'Acts 28:30–31', 28, 30, 'Preaching the kingdom of God with all confidence.'],
    ],
  },
  // === PAULINE EPISTLES ===
  {
    osis: 'Rom', name: 'Romans', testament: 'NT', category: 'Epistles',
    worldTitle: 'Arches of the Roman Way',
    subtitle: 'Grace, Justification & Hope',
    description: 'Soaring travertine arches and a marble Via frame Paul’s monumental letter on grace and life in the Spirit.',
    biome: 'roman_forum', treeStyle: 'cypress', particles: 'pollen', hasWater: false,
    d: [
      ['Not Ashamed of the Gospel', 'Romans 1:16', 1, 16, 'For it is the power of God unto salvation to every one that believeth.'],
      ['Nothing Can Separate', 'Romans 8:38–39', 8, 38, 'Nothing shall be able to separate us from the love of God.'],
      ['Living Sacrifice', 'Romans 12:1–2', 12, 1, 'Be ye transformed by the renewing of your mind.'],
    ],
  },
  {
    osis: '1Cor', name: '1 Corinthians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Harbor Courtyard of Corinth',
    subtitle: 'Unity, Wisdom & Enduring Love',
    description: 'A Mediterranean colonnade overlooking calm sea water symbolizes a diverse church called to unity and love.',
    biome: 'sea_coast', treeStyle: 'cypress', particles: 'pollen', hasWater: true, waterColor: '#4180a1',
    d: [
      ['Wisdom of the Cross', '1 Corinthians 1:18', 1, 18, 'Unto us which are saved the preaching of the cross is the power of God.'],
      ['The Greatest Is Love', '1 Corinthians 13:13', 13, 13, 'Now abideth faith, hope, charity, these three; but the greatest is charity.'],
      ['Victory Over Death', '1 Corinthians 15:57', 15, 57, 'Thanks be to God, which giveth us the victory through our Lord Jesus Christ.'],
    ],
  },
  {
    osis: '2Cor', name: '2 Corinthians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Courtyard of Comfort & Light',
    subtitle: 'Treasure in Earthen Vessels',
    description: 'Warm glowing lanterns inside a peaceful classical cloister reflect God’s strength made perfect in weakness.',
    biome: 'wisdom_cloister', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#4c8e9e', isSymbolicTheme: true,
    d: [
      ['Light in Earthen Vessels', '2 Corinthians 4:6–7', 4, 6, 'We have this treasure in earthen vessels, that the excellency may be of God.'],
      ['New Creation', '2 Corinthians 5:17', 5, 17, 'If any man be in Christ, he is a new creature.'],
      ['Sufficient Grace', '2 Corinthians 12:9', 12, 9, 'My grace is sufficient for thee: for my strength is made perfect in weakness.'],
    ],
  },
  {
    osis: 'Gal', name: 'Galatians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Orchards of Freedom & Spirit',
    subtitle: 'Liberty in Christ & Fruit',
    description: 'Sun-drenched olive orchards and golden meadows illustrate the harvest of the Spirit growing from gospel freedom.',
    biome: 'eden_garden', treeStyle: 'olive', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Crucified With Christ', 'Galatians 2:20', 2, 20, 'Yet not I, but Christ liveth in me.'],
      ['Freedom to Serve', 'Galatians 5:1', 5, 1, 'Stand fast therefore in the liberty wherewith Christ hath made us free.'],
      ['Fruit of the Spirit', 'Galatians 5:22–23', 5, 22, 'Love, joy, peace, longsuffering, gentleness, goodness, faith, meekness, temperance.'],
    ],
  },
  {
    osis: 'Eph', name: 'Ephesians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Temple Arch of Unity',
    subtitle: 'Spiritual Blessings & Peace',
    description: 'A luminous marble basilica courtyard evokes the church built together on Christ as the chief cornerstone.',
    biome: 'roman_forum', treeStyle: 'olive', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Saved by Grace', 'Ephesians 2:8–9', 2, 8, 'For by grace are ye saved through faith; it is the gift of God.'],
      ['Chief Cornerstone', 'Ephesians 2:20', 2, 20, 'Built upon the foundation of the apostles and prophets, Jesus Christ himself.'],
      ['Armour of God', 'Ephesians 6:10–11', 6, 10, 'Put on the whole armour of God, that ye may be able to stand.'],
    ],
  },
  {
    osis: 'Phil', name: 'Philippians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Riverside Terrace of Joy',
    subtitle: 'Steadfast Peace & Contentment',
    description: 'A gentle flower-bordered garden overlooking a tranquil river mirrors Paul’s letter of unshakeable joy.',
    biome: 'mountain_psalms', treeStyle: 'blossom', particles: 'petals', hasWater: true, waterColor: '#5497ad',
    d: [
      ['To Live Is Christ', 'Philippians 1:21', 1, 21, 'For to me to live is Christ, and to die is gain.'],
      ['Rejoice Always', 'Philippians 4:4–7', 4, 4, 'The peace of God, which passeth all understanding, shall keep your hearts.'],
      ['Strength in Christ', 'Philippians 4:13', 4, 13, 'I can do all things through Christ which strengtheneth me.'],
    ],
  },
  {
    osis: 'Col', name: 'Colossians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Observatory of the Preeminent Word',
    subtitle: 'Supremacy of Christ Above All',
    description: 'Beneath a radiant star-strewn night sky, golden marble rings reflect Christ in whom all things hold together.',
    biome: 'night_vision', treeStyle: 'cypress', particles: 'stars', hasWater: false, isSymbolicTheme: true,
    d: [
      ['All Things Consist', 'Colossians 1:16–17', 1, 16, 'By him were all things created, and by him all things consist.'],
      ['Set Your Affection Above', 'Colossians 3:2', 3, 2, 'Set your affection on things above, not on things on the earth.'],
      ['Word Dwelling Richly', 'Colossians 3:16', 3, 16, 'Let the word of Christ dwell in you richly in all wisdom.'],
    ],
  },
  {
    osis: '1Thess', name: '1 Thessalonians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Coastal Watch of Hope',
    subtitle: 'Faith, Love & Ready Waiting',
    description: 'A peaceful harbor promontory looking toward a glowing dawn sky embodies living with hope for Christ’s return.',
    biome: 'sea_coast', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#4c8ca8',
    d: [
      ['Work of Faith', '1 Thessalonians 1:3', 1, 3, 'Remembering your work of faith, labour of love, and patience of hope.'],
      ['Comfort One Another', '1 Thessalonians 4:17–18', 4, 17, 'So shall we ever be with the Lord.'],
      ['Give Thanks Always', '1 Thessalonians 5:16–18', 5, 16, 'Rejoice evermore. Pray without ceasing. In every thing give thanks.'],
    ],
  },
  {
    osis: '2Thess', name: '2 Thessalonians', testament: 'NT', category: 'Epistles',
    worldTitle: 'Courtyard of Steadfast Peace',
    subtitle: 'Perseverance & Unshaken Faith',
    description: 'Calm travertine arches and steady bronze lanterns express perseverance and peace amid shifting times.',
    biome: 'wisdom_cloister', treeStyle: 'cypress', particles: 'mist', hasWater: false,
    d: [
      ['Abiding Faith', '2 Thessalonians 1:3', 1, 3, 'Your faith groweth exceedingly, and the charity of every one toward each other.'],
      ['Stand Fast', '2 Thessalonians 2:15', 2, 15, 'Stand fast, and hold the traditions which ye have been taught.'],
      ['The Lord Is Faithful', '2 Thessalonians 3:3', 3, 3, 'The Lord is faithful, who shall stablish you, and keep you from evil.'],
    ],
  },
  {
    osis: '1Tim', name: '1 Timothy', testament: 'NT', category: 'Epistles',
    worldTitle: 'House of Sound Teaching',
    subtitle: 'Shepherding & Good Conscience',
    description: 'A serene classical study courtyard representing pastoral faithfulness, sound doctrine, and godly devotion.',
    biome: 'wisdom_cloister', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#4f919e',
    d: [
      ['Set an Example', '1 Timothy 4:12', 4, 12, 'Be thou an example of the believers, in word, in conversation, in charity.'],
      ['Godliness & Contentment', '1 Timothy 6:6', 6, 6, 'Godliness with contentment is great gain.'],
      ['Fight the Good Fight', '1 Timothy 6:12', 6, 12, 'Lay hold on eternal life, whereunto thou art also called.'],
    ],
  },
  {
    osis: '2Tim', name: '2 Timothy', testament: 'NT', category: 'Epistles',
    worldTitle: 'Lanterns of the Finished Course',
    subtitle: 'Endurance & Inspired Scripture',
    description: 'Golden dusk light across ancient stone pillars marks Paul’s final call to guard the truth and finish well.',
    biome: 'roman_forum', treeStyle: 'olive', particles: 'embers', hasWater: false,
    d: [
      ['Spirit of Power & Love', '2 Timothy 1:7', 1, 7, 'God hath not given us the spirit of fear; but of power, and of love.'],
      ['All Scripture Inspired', '2 Timothy 3:16–17', 3, 16, 'All scripture is given by inspiration of God, profitable for doctrine.'],
      ['Finished My Course', '2 Timothy 4:7', 4, 7, 'I have fought a good fight, I have finished my course, I have kept the faith.'],
    ],
  },
  {
    osis: 'Titus', name: 'Titus', testament: 'NT', category: 'Epistles',
    worldTitle: 'Mediterranean Island Terraces',
    subtitle: 'Grace & Good Works on Crete',
    description: 'Coastal cypresses and sunlit white stone paths evoke the island communities of Crete exhorted to do good.',
    biome: 'sea_coast', treeStyle: 'cypress', particles: 'pollen', hasWater: true, waterColor: '#458ca8',
    d: [
      ['Grace Hath Appeared', 'Titus 2:11–12', 2, 11, 'The grace of God that bringeth salvation hath appeared to all men.'],
      ['Blessed Hope', 'Titus 2:13', 2, 13, 'Looking for that blessed hope, and the glorious appearing of our great God.'],
      ['Mercy & Renewal', 'Titus 3:5', 3, 5, 'Not by works of righteousness, but according to his mercy he saved us.'],
    ],
  },
  {
    osis: 'Phlm', name: 'Philemon', testament: 'NT', category: 'Epistles',
    worldTitle: 'Courtyard of Reconciliation',
    subtitle: 'Brotherhood & Forgiving Grace',
    description: 'An intimate olive-shaded patio symbolizing warm hospitality, forgiveness, and restored brotherhood in Christ.',
    biome: 'wisdom_cloister', treeStyle: 'blossom', particles: 'pollen', hasWater: false,
    d: [
      ['Partnership in Faith', 'Philemon 1:6', 1, 6, 'That the communication of thy faith may become effectual.'],
      ['More Than a Servant', 'Philemon 1:16', 1, 16, 'Not now as a servant, but above a servant, a brother beloved.'],
      ['Receive Him as Myself', 'Philemon 1:17', 1, 17, 'If thou count me therefore a partner, receive him as myself.'],
    ],
  },
  // === GENERAL EPISTLES & REVELATION ===
  {
    osis: 'Heb', name: 'Hebrews', testament: 'NT', category: 'Epistles',
    worldTitle: 'Sanctuary of the Greater Covenant',
    subtitle: 'Faith’s Anchor & Cloud of Witnesses',
    description: 'Luminous marble colonnades ascending toward bright skies celebrate Christ our High Priest and anchor of the soul.',
    biome: 'jerusalem_temple', treeStyle: 'cypress', particles: 'pollen', hasWater: false, isSymbolicTheme: true,
    d: [
      ['Radiance of His Glory', 'Hebrews 1:3', 1, 3, 'Upholding all things by the word of his power.'],
      ['Substance of Things Hoped For', 'Hebrews 11:1', 11, 1, 'Faith is the substance of things hoped for, the evidence of things not seen.'],
      ['Looking Unto Jesus', 'Hebrews 12:1–2', 12, 2, 'The author and finisher of our faith.'],
    ],
  },
  {
    osis: 'Jas', name: 'James', testament: 'NT', category: 'Epistles',
    worldTitle: 'Quiet Terrace of Living Faith',
    subtitle: 'Wisdom, Speech & Faithful Action',
    description: 'Practical stone paths surrounded by flowering olive trees reflect faith visibly lived out in love and humility.',
    biome: 'wisdom_cloister', treeStyle: 'olive', particles: 'pollen', hasWater: true, waterColor: '#5697a3',
    d: [
      ['Ask for Wisdom', 'James 1:5', 1, 5, 'If any of you lack wisdom, let him ask of God, that giveth liberally.'],
      ['Doers of the Word', 'James 1:22', 1, 22, 'Be ye doers of the word, and not hearers only.'],
      ['Every Good Gift', 'James 1:17', 1, 17, 'Every good gift and every perfect gift is from above.'],
    ],
  },
  {
    osis: '1Pet', name: '1 Peter', testament: 'NT', category: 'Epistles',
    worldTitle: 'Coastal Lighthouse of Living Hope',
    subtitle: 'Steadfastness & Chosen People',
    description: 'Golden sunrise over tranquil rocky shores symbolizes living hope preserved for pilgrims scattered across Asia Minor.',
    biome: 'sea_coast', treeStyle: 'cypress', particles: 'mist', hasWater: true, waterColor: '#3f7d9c',
    d: [
      ['A Lively Hope', '1 Peter 1:3', 1, 3, 'Begotten us again unto a lively hope by the resurrection of Jesus Christ.'],
      ['Living Stones', '1 Peter 2:5', 2, 5, 'Ye also, as lively stones, are built up a spiritual house.'],
      ['Cast Your Care', '1 Peter 5:7', 5, 7, 'Casting all your care upon him; for he careth for you.'],
    ],
  },
  {
    osis: '2Pet', name: '2 Peter', testament: 'NT', category: 'Epistles',
    worldTitle: 'Horizon of the Day Star',
    subtitle: 'Growth, Truth & New Heavens',
    description: 'Misty high ridges illuminated by first morning starlight represent God’s sure prophetic word and promised renewal.',
    biome: 'mountain_psalms', treeStyle: 'cedar', particles: 'stars', hasWater: false,
    d: [
      ['Grow in Grace', '2 Peter 3:18', 3, 18, 'Grow in grace, and in the knowledge of our Lord and Saviour Jesus Christ.'],
      ['Precious Promises', '2 Peter 1:4', 1, 4, 'Whereby are given unto us exceeding great and precious promises.'],
      ['New Heavens & Earth', '2 Peter 3:13', 3, 13, 'We look for new heavens and a new earth, wherein dwelleth righteousness.'],
    ],
  },
  {
    osis: '1John', name: '1 John', testament: 'NT', category: 'Epistles',
    worldTitle: 'Garden of Fellowship & Light',
    subtitle: 'God Is Love & Truth',
    description: 'Warm sunlit courtyard pools and gentle white blossoms reflect John’s call to walk in the light and love one another.',
    biome: 'eden_garden', treeStyle: 'blossom', particles: 'pollen', hasWater: true, waterColor: '#5ea8ad', isSymbolicTheme: true,
    d: [
      ['Walk in the Light', '1 John 1:7', 1, 7, 'If we walk in the light, we have fellowship one with another.'],
      ['Love One Another', '1 John 4:7–8', 4, 7, 'Beloved, let us love one another: for love is of God.'],
      ['Perfect Love Casts Out Fear', '1 John 4:18', 4, 18, 'There is no fear in love; but perfect love casteth out fear.'],
    ],
  },
  {
    osis: '2John', name: '2 John', testament: 'NT', category: 'Epistles',
    worldTitle: 'Walkway of Truth & Love',
    subtitle: 'Steadfast Hospitality in Truth',
    description: 'A quiet arched courtyard leading toward morning light symbolizes walking faithfully in Christ’s truth and love.',
    biome: 'wisdom_cloister', treeStyle: 'blossom', particles: 'pollen', hasWater: false,
    d: [
      ['Walking in Truth', '2 John 1:4', 1, 4, 'I rejoiced greatly that I found of thy children walking in truth.'],
      ['Commandment of Love', '2 John 1:6', 1, 6, 'This is love, that we walk after his commandments.'],
      ['Full Reward', '2 John 1:8', 1, 8, 'Look to yourselves, that we receive a full reward.'],
    ],
  },
  {
    osis: '3John', name: '3 John', testament: 'NT', category: 'Epistles',
    worldTitle: 'Pilgrim’s Courtyard of Welcome',
    subtitle: 'Faithful Hospitality & Truth',
    description: 'A welcoming sunlit garden with stone benches honors those who walk in truth and support gospel messengers.',
    biome: 'wisdom_cloister', treeStyle: 'olive', particles: 'pollen', hasWater: false,
    d: [
      ['Prosper in Soul', '3 John 1:2', 1, 2, 'I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.'],
      ['No Greater Joy', '3 John 1:4', 1, 4, 'I have no greater joy than to hear that my children walk in truth.'],
      ['Follow That Which Is Good', '3 John 1:11', 1, 11, 'He that doeth good is of God.'],
    ],
  },
  {
    osis: 'Jude', name: 'Jude', testament: 'NT', category: 'Epistles',
    worldTitle: 'Bastion of Kept Faith',
    subtitle: 'Contend, Build & Stand Firm',
    description: 'Strong limestone arches under a radiant twilight sky echo Jude’s stirring doxology to Him who keeps His people.',
    biome: 'night_vision', treeStyle: 'cypress', particles: 'stars', hasWater: false,
    d: [
      ['Mercy & Peace Multiplied', 'Jude 1:2', 1, 2, 'Mercy unto you, and peace, and love, be multiplied.'],
      ['Keep Yourselves in Love', 'Jude 1:20–21', 1, 20, 'Building up yourselves on your most holy faith, praying in the Holy Ghost.'],
      ['Able to Keep You', 'Jude 1:24–25', 1, 24, 'Now unto him that is able to keep you from falling, be glory and majesty.'],
    ],
  },
  {
    osis: 'Rev', name: 'Revelation', testament: 'NT', category: 'Prophecy',
    worldTitle: 'The New Jerusalem',
    subtitle: 'Crystal River, Pearl Gates & Glory',
    description: 'Luminous pearl-gold arches, a radiant crystal river, and jewel-lit spires evoke the symbolic closing visions of Scripture.',
    biome: 'new_jerusalem', treeStyle: 'blossom', particles: 'stars', hasWater: true, waterColor: '#6ec4d9', isSymbolicTheme: true,
    d: [
      ['Alpha and Omega', 'Revelation 1:8', 1, 8, 'I am Alpha and Omega, the beginning and the ending, saith the Lord.'],
      ['All Things New', 'Revelation 21:4–5', 21, 4, 'God shall wipe away all tears; behold, I make all things new.'],
      ['River & Tree of Life', 'Revelation 22:1–2', 22, 1, 'A pure river of water of life, clear as crystal, proceeding out of the throne of God.'],
    ],
  },
];

export const BOOK_WORLD_CONFIGS: BookWorldConfig[] = RAW_WORLD_SEEDS.map(
  (seed) => ({
    osis: seed.osis,
    name: seed.name,
    testament: seed.testament,
    category: seed.category,
    worldTitle: seed.worldTitle,
    subtitle: seed.subtitle,
    description: seed.description,
    biome: seed.biome,
    palette: BIOME_PALETTES[seed.biome],
    treeStyle: seed.treeStyle,
    particles: seed.particles,
    hasWater: seed.hasWater,
    waterColor: seed.waterColor ?? '#4a94a8',
    isSymbolicTheme: seed.isSymbolicTheme,
    discoveries: makeSeededDiscoveries(seed.osis, seed.d[0], seed.d[1], seed.d[2]),
  }),
);

export const BOOK_WORLD_BY_OSIS: Record<string, BookWorldConfig> = Object.fromEntries(
  BOOK_WORLD_CONFIGS.map((w) => [w.osis, w]),
);
