import type { BibleBookMeta, BookCategory, Testament } from '../types';

interface RawBookSeed {
  id: number;
  osis: string;
  name: string;
  testament: Testament;
  category: BookCategory;
  chapters: number;
  verses: number;
  description: string;
  keyVerseRef: string;
}

const BOOK_SEEDS: RawBookSeed[] = [
  // OLD TESTAMENT — LAW (5)
  {
    id: 1, osis: 'Gen', name: 'Genesis', testament: 'OT', category: 'Law', chapters: 50, verses: 1533,
    description: 'The book of beginnings: creation, the fall, the flood, and the covenant patriarchs Abraham, Isaac, Jacob, and Joseph.',
    keyVerseRef: 'Gen 1:1',
  },
  {
    id: 2, osis: 'Exod', name: 'Exodus', testament: 'OT', category: 'Law', chapters: 40, verses: 1213,
    description: 'Israel’s deliverance from slavery in Egypt, the Passover, the covenant at Mount Sinai, and the construction of the Tabernacle.',
    keyVerseRef: 'Exod 20:2-3',
  },
  {
    id: 3, osis: 'Lev', name: 'Leviticus', testament: 'OT', category: 'Law', chapters: 27, verses: 859,
    description: 'Laws of holiness, offerings, priesthood consecration, and sacred feasts given to Israel at Sinai.',
    keyVerseRef: 'Lev 19:18',
  },
  {
    id: 4, osis: 'Num', name: 'Numbers', testament: 'OT', category: 'Law', chapters: 36, verses: 1288,
    description: 'The wilderness journey from Mount Sinai to the plains of Moab, numbering the tribes and testing Israel’s faithfulness.',
    keyVerseRef: 'Num 6:24-26',
  },
  {
    id: 5, osis: 'Deut', name: 'Deuteronomy', testament: 'OT', category: 'Law', chapters: 34, verses: 959,
    description: 'Moses’ farewell addresses renewing the covenant before Israel enters the Promised Land.',
    keyVerseRef: 'Deut 6:4-5',
  },

  // OLD TESTAMENT — HISTORY (12)
  {
    id: 6, osis: 'Josh', name: 'Joshua', testament: 'OT', category: 'History', chapters: 24, verses: 658,
    description: 'Crossing the Jordan River, settling the land of Canaan, and Joshua’s call to faithful service.',
    keyVerseRef: 'Josh 1:9',
  },
  {
    id: 7, osis: 'Judg', name: 'Judges', testament: 'OT', category: 'History', chapters: 21, verses: 618,
    description: 'Cycles of apostasy, oppression, repentance, and deliverance through Israel’s tribal judges.',
    keyVerseRef: 'Judg 21:25',
  },
  {
    id: 8, osis: 'Ruth', name: 'Ruth', testament: 'OT', category: 'History', chapters: 4, verses: 85,
    description: 'A story of loyalty, kindness, and redemption through Ruth and Boaz in Bethlehem during the time of the judges.',
    keyVerseRef: 'Ruth 1:16',
  },
  {
    id: 9, osis: '1Sam', name: '1 Samuel', testament: 'OT', category: 'History', chapters: 31, verses: 810,
    description: 'The ministry of Samuel, the rise of King Saul, and the anointing and early trials of David.',
    keyVerseRef: '1Sam 16:7',
  },
  {
    id: 10, osis: '2Sam', name: '2 Samuel', testament: 'OT', category: 'History', chapters: 24, verses: 695,
    description: 'The reign of King David, establishing Jerusalem and receiving the enduring covenant promise.',
    keyVerseRef: '2Sam 7:16',
  },
  {
    id: 11, osis: '1Kgs', name: '1 Kings', testament: 'OT', category: 'History', chapters: 22, verses: 816,
    description: 'Solomon’s wisdom and Temple, the division of the kingdom, and the prophetic ministry of Elijah.',
    keyVerseRef: '1Kgs 8:27',
  },
  {
    id: 12, osis: '2Kgs', name: '2 Kings', testament: 'OT', category: 'History', chapters: 25, verses: 719,
    description: 'Elisha’s ministry and the history of Israel and Judah culminating in the Assyrian and Babylonian exiles.',
    keyVerseRef: '2Kgs 17:13',
  },
  {
    id: 13, osis: '1Chr', name: '1 Chronicles', testament: 'OT', category: 'History', chapters: 29, verses: 942,
    description: 'Sacred genealogies from Adam and a spiritual chronicle of David’s reign and Temple preparations.',
    keyVerseRef: '1Chr 29:11',
  },
  {
    id: 14, osis: '2Chr', name: '2 Chronicles', testament: 'OT', category: 'History', chapters: 36, verses: 822,
    description: 'Solomon’s Temple dedication and the kings of Judah through the exile and Cyrus’s decree of return.',
    keyVerseRef: '2Chr 7:14',
  },
  {
    id: 15, osis: 'Ezra', name: 'Ezra', testament: 'OT', category: 'History', chapters: 10, verses: 280,
    description: 'The return of Jewish exiles from Babylon, rebuilding the Jerusalem Temple, and spiritual renewal under Ezra.',
    keyVerseRef: 'Ezra 7:10',
  },
  {
    id: 16, osis: 'Neh', name: 'Nehemiah', testament: 'OT', category: 'History', chapters: 13, verses: 406,
    description: 'Rebuilding the walls of Jerusalem with perseverance and prayer, and renewing covenant life.',
    keyVerseRef: 'Neh 8:10',
  },
  {
    id: 17, osis: 'Esth', name: 'Esther', testament: 'OT', category: 'History', chapters: 10, verses: 167,
    description: 'Providence and courage as Queen Esther intercedes to preserve the Jewish people in Persia.',
    keyVerseRef: 'Esth 4:14',
  },

  // OLD TESTAMENT — WISDOM & POETRY (5)
  {
    id: 18, osis: 'Job', name: 'Job', testament: 'OT', category: 'Wisdom & Poetry', chapters: 42, verses: 1070,
    description: 'A profound poetic dialogue wrestling with suffering, justice, human frailty, and God’s sovereign majesty.',
    keyVerseRef: 'Job 19:25',
  },
  {
    id: 19, osis: 'Ps', name: 'Psalms', testament: 'OT', category: 'Wisdom & Poetry', chapters: 150, verses: 2461,
    description: 'Israel’s sacred hymnal of praise, lament, thanksgiving, wisdom, and trust in God.',
    keyVerseRef: 'Ps 23:1',
  },
  {
    id: 20, osis: 'Prov', name: 'Proverbs', testament: 'OT', category: 'Wisdom & Poetry', chapters: 31, verses: 915,
    description: 'Practical wisdom for daily life rooted in reverence for God, integrity, and discernment.',
    keyVerseRef: 'Prov 3:5-6',
  },
  {
    id: 21, osis: 'Eccl', name: 'Ecclesiastes', testament: 'OT', category: 'Wisdom & Poetry', chapters: 12, verses: 222,
    description: 'Reflections of the Preacher on fleeting earthly pursuits and finding enduring meaning in revering God.',
    keyVerseRef: 'Eccl 12:13',
  },
  {
    id: 22, osis: 'Song', name: 'Song of Solomon', testament: 'OT', category: 'Wisdom & Poetry', chapters: 8, verses: 117,
    description: 'Lyrical poetry celebrating devoted love, faithfulness, and beauty.',
    keyVerseRef: 'Song 8:6-7',
  },

  // OLD TESTAMENT — MAJOR PROPHETS (5)
  {
    id: 23, osis: 'Isa', name: 'Isaiah', testament: 'OT', category: 'Major Prophets', chapters: 66, verses: 1292,
    description: 'Prophecies of judgment, comfort, the Suffering Servant, and the promised renewal of creation.',
    keyVerseRef: 'Isa 40:31',
  },
  {
    id: 24, osis: 'Jer', name: 'Jeremiah', testament: 'OT', category: 'Major Prophets', chapters: 52, verses: 1364,
    description: 'Warnings to Judah before Jerusalem’s fall alongside the promise of a new covenant written on the heart.',
    keyVerseRef: 'Jer 29:11',
  },
  {
    id: 25, osis: 'Lam', name: 'Lamentations', testament: 'OT', category: 'Major Prophets', chapters: 5, verses: 154,
    description: 'Poetic laments over Jerusalem’s destruction anchored by hope in God’s unfailing mercies.',
    keyVerseRef: 'Lam 3:22-23',
  },
  {
    id: 26, osis: 'Ezek', name: 'Ezekiel', testament: 'OT', category: 'Major Prophets', chapters: 48, verses: 1273,
    description: 'Visions in Babylonian exile of God’s glory, national restoration, and life-giving renewal.',
    keyVerseRef: 'Ezek 36:26',
  },
  {
    id: 27, osis: 'Dan', name: 'Daniel', testament: 'OT', category: 'Major Prophets', chapters: 12, verses: 357,
    description: 'Faithfulness in Babylonian exile and apocalyptic visions of God’s everlasting kingdom.',
    keyVerseRef: 'Dan 2:44',
  },

  // OLD TESTAMENT — MINOR PROPHETS (12)
  {
    id: 28, osis: 'Hos', name: 'Hosea', testament: 'OT', category: 'Minor Prophets', chapters: 14, verses: 197,
    description: 'A portrait of steadfast covenant love calling wayward Israel back to faithfulness.',
    keyVerseRef: 'Hos 6:6',
  },
  {
    id: 29, osis: 'Joel', name: 'Joel', testament: 'OT', category: 'Minor Prophets', chapters: 3, verses: 73,
    description: 'A call to heartfelt repentance and the promised outpouring of God’s Spirit.',
    keyVerseRef: 'Joel 2:28',
  },
  {
    id: 30, osis: 'Amos', name: 'Amos', testament: 'OT', category: 'Minor Prophets', chapters: 9, verses: 146,
    description: 'A shepherd prophet’s urgent plea for righteousness, mercy, and social justice.',
    keyVerseRef: 'Amos 5:24',
  },
  {
    id: 31, osis: 'Obad', name: 'Obadiah', testament: 'OT', category: 'Minor Prophets', chapters: 1, verses: 21,
    description: 'The shortest Old Testament book, pronouncing justice upon pride and the triumph of God’s kingdom.',
    keyVerseRef: 'Obad 1:15',
  },
  {
    id: 32, osis: 'Jonah', name: 'Jonah', testament: 'OT', category: 'Minor Prophets', chapters: 4, verses: 48,
    description: 'A reluctant prophet sent to Nineveh revealing the breadth of divine compassion.',
    keyVerseRef: 'Jonah 2:9',
  },
  {
    id: 33, osis: 'Mic', name: 'Micah', testament: 'OT', category: 'Minor Prophets', chapters: 7, verses: 105,
    description: 'Prophecies of justice, Bethlehem’s promised ruler, and walking humbly with God.',
    keyVerseRef: 'Mic 6:8',
  },
  {
    id: 34, osis: 'Nah', name: 'Nahum', testament: 'OT', category: 'Minor Prophets', chapters: 3, verses: 47,
    description: 'A declaration of God’s refuge for the oppressed and judgment upon Nineveh.',
    keyVerseRef: 'Nah 1:7',
  },
  {
    id: 35, osis: 'Hab', name: 'Habakkuk', testament: 'OT', category: 'Minor Prophets', chapters: 3, verses: 56,
    description: 'Honest dialogue with God through troubling times ending in a song of steadfast trust.',
    keyVerseRef: 'Hab 2:4',
  },
  {
    id: 36, osis: 'Zeph', name: 'Zephaniah', testament: 'OT', category: 'Minor Prophets', chapters: 3, verses: 53,
    description: 'Warnings of the Day of the Lord and a joyful promise of restoration for a humble remnant.',
    keyVerseRef: 'Zeph 3:17',
  },
  {
    id: 37, osis: 'Hag', name: 'Haggai', testament: 'OT', category: 'Minor Prophets', chapters: 2, verses: 38,
    description: 'Post-exilic encouragement to prioritize and rebuild the Jerusalem Temple.',
    keyVerseRef: 'Hag 2:9',
  },
  {
    id: 38, osis: 'Zech', name: 'Zechariah', testament: 'OT', category: 'Minor Prophets', chapters: 14, verses: 211,
    description: 'Symbolic visions encouraging Jerusalem’s restoration and foretelling the coming peaceful King.',
    keyVerseRef: 'Zech 4:6',
  },
  {
    id: 39, osis: 'Mal', name: 'Malachi', testament: 'OT', category: 'Minor Prophets', chapters: 4, verses: 55,
    description: 'The final prophetic voice of the Old Testament calling for faithful worship and preparing the way.',
    keyVerseRef: 'Mal 3:1',
  },

  // NEW TESTAMENT — GOSPELS (4)
  {
    id: 40, osis: 'Matt', name: 'Matthew', testament: 'NT', category: 'Gospels', chapters: 28, verses: 1071,
    description: 'Jesus presented as the promised Messiah and King, featuring the Sermon on the Mount and Great Commission.',
    keyVerseRef: 'Matt 5:3-10',
  },
  {
    id: 41, osis: 'Mark', name: 'Mark', testament: 'NT', category: 'Gospels', chapters: 16, verses: 678,
    description: 'A swift, vivid Gospel highlighting Jesus’ compassionate deeds, miracles, and sacrificial service.',
    keyVerseRef: 'Mark 10:45',
  },
  {
    id: 42, osis: 'Luke', name: 'Luke', testament: 'NT', category: 'Gospels', chapters: 24, verses: 1151,
    description: 'A carefully investigated Gospel recording the nativity, beloved parables, and compassion for all peoples.',
    keyVerseRef: 'Luke 19:10',
  },
  {
    id: 43, osis: 'John', name: 'John', testament: 'NT', category: 'Gospels', chapters: 21, verses: 879,
    description: 'A theological portrait of Jesus as the eternal Word, Light of the World, and Good Shepherd.',
    keyVerseRef: 'John 3:16',
  },

  // NEW TESTAMENT — EARLY CHURCH (1)
  {
    id: 44, osis: 'Acts', name: 'Acts', testament: 'NT', category: 'Early Church', chapters: 28, verses: 1007,
    description: 'The birth and spread of the early Christian community from Jerusalem through Judea, Samaria, and to Rome.',
    keyVerseRef: 'Acts 1:8',
  },

  // NEW TESTAMENT — PAULINE EPISTLES (13)
  {
    id: 45, osis: 'Rom', name: 'Romans', testament: 'NT', category: 'Pauline Epistles', chapters: 16, verses: 433,
    description: 'Paul’s comprehensive exposition of grace, faith, righteousness, and renewed life in Christ.',
    keyVerseRef: 'Rom 8:28',
  },
  {
    id: 46, osis: '1Cor', name: '1 Corinthians', testament: 'NT', category: 'Pauline Epistles', chapters: 16, verses: 437,
    description: 'Pastoral counsel on unity, spiritual gifts, the Resurrection, and the supremacy of love.',
    keyVerseRef: '1Cor 13:4-7',
  },
  {
    id: 47, osis: '2Cor', name: '2 Corinthians', testament: 'NT', category: 'Pauline Epistles', chapters: 13, verses: 257,
    description: 'A heartfelt letter on ministry through weakness, comfort in affliction, and reconciliation.',
    keyVerseRef: '2Cor 12:9',
  },
  {
    id: 48, osis: 'Gal', name: 'Galatians', testament: 'NT', category: 'Pauline Epistles', chapters: 6, verses: 149,
    description: 'A vigorous defense of Christian freedom in grace and the fruit of the Spirit.',
    keyVerseRef: 'Gal 5:22-23',
  },
  {
    id: 49, osis: 'Eph', name: 'Ephesians', testament: 'NT', category: 'Pauline Epistles', chapters: 6, verses: 155,
    description: 'The mystery of unity in Christ, salvation by grace through faith, and spiritual armor.',
    keyVerseRef: 'Eph 2:8-9',
  },
  {
    id: 50, osis: 'Phil', name: 'Philippians', testament: 'NT', category: 'Pauline Epistles', chapters: 4, verses: 104,
    description: 'A letter of enduring joy written from prison, calling believers to humility and peace.',
    keyVerseRef: 'Phil 4:13',
  },
  {
    id: 51, osis: 'Col', name: 'Colossians', testament: 'NT', category: 'Pauline Epistles', chapters: 4, verses: 95,
    description: 'Exalting the supremacy of Christ over creation and the fullness of life found in Him.',
    keyVerseRef: 'Col 3:23',
  },
  {
    id: 52, osis: '1Thess', name: '1 Thessalonians', testament: 'NT', category: 'Pauline Epistles', chapters: 5, verses: 89,
    description: 'Encouragement in faith, love, and steadfast hope in the Lord’s return.',
    keyVerseRef: '1Thess 5:16-18',
  },
  {
    id: 53, osis: '2Thess', name: '2 Thessalonians', testament: 'NT', category: 'Pauline Epistles', chapters: 3, verses: 47,
    description: 'Clarifying perseverance, steady work, and patient endurance amid trials.',
    keyVerseRef: '2Thess 3:3',
  },
  {
    id: 54, osis: '1Tim', name: '1 Timothy', testament: 'NT', category: 'Pauline Epistles', chapters: 6, verses: 113,
    description: 'Guidance for church leadership, sound teaching, prayer, and godliness.',
    keyVerseRef: '1Tim 4:12',
  },
  {
    id: 55, osis: '2Tim', name: '2 Timothy', testament: 'NT', category: 'Pauline Epistles', chapters: 4, verses: 83,
    description: 'Paul’s final testament urging courage, endurance, and faithfulness to Scripture.',
    keyVerseRef: '2Tim 3:16',
  },
  {
    id: 56, osis: 'Titus', name: 'Titus', testament: 'NT', category: 'Pauline Epistles', chapters: 3, verses: 46,
    description: 'Instructions for healthy church order in Crete and living lives adorned by good works.',
    keyVerseRef: 'Titus 3:5',
  },
  {
    id: 57, osis: 'Phlm', name: 'Philemon', testament: 'NT', category: 'Pauline Epistles', chapters: 1, verses: 25,
    description: 'A personal appeal for forgiveness, brotherhood, and reconciliation on behalf of Onesimus.',
    keyVerseRef: 'Phlm 1:16',
  },

  // NEW TESTAMENT — GENERAL EPISTLES (8)
  {
    id: 58, osis: 'Heb', name: 'Hebrews', testament: 'NT', category: 'General Epistles', chapters: 13, verses: 303,
    description: 'Revealing Christ as the supreme High Priest and enduring anchor of faith.',
    keyVerseRef: 'Heb 11:1',
  },
  {
    id: 59, osis: 'Jas', name: 'James', testament: 'NT', category: 'General Epistles', chapters: 5, verses: 108,
    description: 'Practical wisdom linking living faith with humility, speech, patience, and mercy.',
    keyVerseRef: 'Jas 1:5',
  },
  {
    id: 60, osis: '1Pet', name: '1 Peter', testament: 'NT', category: 'General Epistles', chapters: 5, verses: 105,
    description: 'Living hope and steadfast grace for believers enduring trials as pilgrims.',
    keyVerseRef: '1Pet 5:7',
  },
  {
    id: 61, osis: '2Pet', name: '2 Peter', testament: 'NT', category: 'General Epistles', chapters: 3, verses: 61,
    description: 'Growing in spiritual knowledge, guarding truth, and awaiting the promised renewal.',
    keyVerseRef: '2Pet 3:9',
  },
  {
    id: 62, osis: '1John', name: '1 John', testament: 'NT', category: 'General Epistles', chapters: 5, verses: 105,
    description: 'Assurance of fellowship with God who is light and love.',
    keyVerseRef: '1John 4:8',
  },
  {
    id: 63, osis: '2John', name: '2 John', testament: 'NT', category: 'General Epistles', chapters: 1, verses: 13,
    description: 'Walking together in truth and love while guarding sound apostolic teaching.',
    keyVerseRef: '2John 1:6',
  },
  {
    id: 64, osis: '3John', name: '3 John', testament: 'NT', category: 'General Epistles', chapters: 1, verses: 14,
    description: 'Commending hospitality and faithful support for traveling teachers of the truth.',
    keyVerseRef: '3John 1:11',
  },
  {
    id: 65, osis: 'Jude', name: 'Jude', testament: 'NT', category: 'General Epistles', chapters: 1, verses: 25,
    description: 'A brief exhortation to contend earnestly for the faith and persevere in mercy.',
    keyVerseRef: 'Jude 1:24-25',
  },

  // NEW TESTAMENT — PROPHECY (1)
  {
    id: 66, osis: 'Rev', name: 'Revelation', testament: 'NT', category: 'Prophecy', chapters: 22, verses: 404,
    description: 'Apocalyptic visions given to John of Patmos unveiling heavenly worship, triumph over evil, and the New Creation.',
    keyVerseRef: 'Rev 21:4',
  },
];

interface ShelfBaySpec {
  id: string;
  label: string;
  wing: Testament;
  centerX: number;
  shelfZ: number;
  face: 'south' | 'north';
  books: string[]; // OSIS codes
}

/**
 * Spatial shelf bay plan in the Grand Library:
 * - West Wing (OT): X = -16.5, stacks at Z = 15, 8.5, 2, -4.5
 * - East Wing (NT): X = +16.5, stacks at Z = 15, 8.5, 2
 * Each stack is 7.8m wide (X span 12.6..20.4) and 1.1m deep (Z +/- 0.55).
 * Books sit on the exposed waist/eye-level ledge (Y = 1.32m) facing cleanly into the aisle.
 */
export const SHELF_BAYS: ShelfBaySpec[] = [
  // WEST WING (Old Testament — 39 books)
  {
    id: 'W1-S',
    label: 'Old Testament · Books of the Law',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 15.0,
    face: 'south',
    books: ['Gen', 'Exod', 'Lev', 'Num', 'Deut'],
  },
  {
    id: 'W1-N',
    label: 'Old Testament · Historical Books I',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 15.0,
    face: 'north',
    books: ['Josh', 'Judg', 'Ruth', '1Sam', '2Sam', '1Kgs'],
  },
  {
    id: 'W2-S',
    label: 'Old Testament · Historical Books II',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 8.5,
    face: 'south',
    books: ['2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh', 'Esth'],
  },
  {
    id: 'W2-N',
    label: 'Old Testament · Wisdom & Poetry',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 8.5,
    face: 'north',
    books: ['Job', 'Ps', 'Prov', 'Eccl', 'Song'],
  },
  {
    id: 'W3-S',
    label: 'Old Testament · Major Prophets',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 2.0,
    face: 'south',
    books: ['Isa', 'Jer', 'Lam', 'Ezek', 'Dan'],
  },
  {
    id: 'W3-N',
    label: 'Old Testament · Minor Prophets I',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: 2.0,
    face: 'north',
    books: ['Hos', 'Joel', 'Amos', 'Obad', 'Jonah', 'Mic'],
  },
  {
    id: 'W4-S',
    label: 'Old Testament · Minor Prophets II',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: -4.5,
    face: 'south',
    books: ['Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal'],
  },
  {
    id: 'W4-N',
    label: 'Old Testament · Hebrew Archive & Messianic Promise',
    wing: 'OT',
    centerX: -16.5,
    shelfZ: -4.5,
    face: 'north',
    books: [],
  },

  // EAST WING (New Testament — 27 books)
  {
    id: 'E1-S',
    label: 'New Testament · The Four Gospels',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 15.0,
    face: 'south',
    books: ['Matt', 'Mark', 'Luke', 'John'],
  },
  {
    id: 'E1-N',
    label: 'New Testament · Early Church & Pauline I',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 15.0,
    face: 'north',
    books: ['Acts', 'Rom', '1Cor', '2Cor', 'Gal', 'Eph'],
  },
  {
    id: 'E2-S',
    label: 'New Testament · Pauline Epistles II',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 8.5,
    face: 'south',
    books: ['Phil', 'Col', '1Thess', '2Thess', '1Tim', '2Tim'],
  },
  {
    id: 'E2-N',
    label: 'New Testament · Pastoral & General I',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 8.5,
    face: 'north',
    books: ['Titus', 'Phlm', 'Heb', 'Jas', '1Pet'],
  },
  {
    id: 'E3-S',
    label: 'New Testament · General Epistles & Revelation',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 2.0,
    face: 'south',
    books: ['2Pet', '1John', '2John', '3John', 'Jude', 'Rev'],
  },
  {
    id: 'E3-N',
    label: 'New Testament · Apostolic Anthology',
    wing: 'NT',
    centerX: 16.5,
    shelfZ: 2.0,
    face: 'north',
    books: [],
  },
];

const CATEGORY_COLORS: Record<BookCategory, string> = {
  Law: '#6a2e25',
  History: '#4a3525',
  'Wisdom & Poetry': '#2c443c',
  'Major Prophets': '#4b3348',
  'Minor Prophets': '#5a432a',
  Gospels: '#742828',
  'Early Church': '#3b4a58',
  'Pauline Epistles': '#2d3f4a',
  'General Epistles': '#4f4330',
  Prophecy: '#664820',
};

const PEDESTAL_OVERRIDES: Record<string, { position: [number, number, number]; rotationY: number }> = {
  Gen: { position: [-10.8, 1.08, 16.2], rotationY: 0.42 },
  Ps: { position: [-10.8, 1.08, 5.2], rotationY: 0.0 },
  John: { position: [10.8, 1.08, 16.2], rotationY: -0.42 },
  Rev: { position: [10.8, 1.08, 5.2], rotationY: 0.0 },
};

// Centered offsets within the 4 clear sub-bay windows (avoiding pilasters at -1.92, 0, +1.92)
const SUB_BAY_OFFSETS: Record<number, number[]> = {
  3: [-2.87, 0.96, 2.87],
  4: [-2.87, -0.96, 0.96, 2.87],
  5: [-3.22, -2.52, -0.96, 0.96, 2.87],
  6: [-3.22, -2.52, -0.96, 0.96, 2.52, 3.22],
};

function computeBooksWithLayout(): BibleBookMeta[] {
  const slotLookup = new Map<string, { position: [number, number, number]; rotationY: number; shelfLabel: string; onPedestal?: boolean }>();

  for (const bay of SHELF_BAYS) {
    if (bay.books.length === 0) continue;
    const zOffset = bay.face === 'south' ? 0.56 : -0.56;
    const rotY = bay.face === 'south' ? 0 : Math.PI;

    const shelfBooks: string[] = [];
    bay.books.forEach((osis) => {
      if (PEDESTAL_OVERRIDES[osis]) {
        slotLookup.set(osis, {
          ...PEDESTAL_OVERRIDES[osis],
          shelfLabel: `${bay.label} (Display Pedestal)`,
          onPedestal: true,
        });
      } else {
        shelfBooks.push(osis);
      }
    });

    const offsets =
      SUB_BAY_OFFSETS[shelfBooks.length] ??
      shelfBooks.map((_, i) => {
        const c = shelfBooks.length;
        const t = c === 1 ? 0 : i / (c - 1) - 0.5;
        return t * 5.8;
      });

    shelfBooks.forEach((osis, idx) => {
      const x = bay.centerX + (offsets[idx] ?? 0);
      slotLookup.set(osis, {
        position: [x, 1.32, bay.shelfZ + zOffset],
        rotationY: rotY,
        shelfLabel: bay.label,
      });
    });
  }

  return BOOK_SEEDS.map((seed) => {
    const placement = slotLookup.get(seed.osis) ?? {
      position: [0, 1.32, 0] as [number, number, number],
      rotationY: 0,
      shelfLabel: seed.category,
    };

    return {
      ...seed,
      color: CATEGORY_COLORS[seed.category],
      position: placement.position,
      rotationY: placement.rotationY,
      shelfLabel: placement.shelfLabel,
      onPedestal: placement.onPedestal,
    };
  });
}

export const BIBLE_BOOKS: BibleBookMeta[] = computeBooksWithLayout();

export const BOOK_BY_OSIS: Record<string, BibleBookMeta> = Object.fromEntries(
  BIBLE_BOOKS.map((book) => [book.osis, book]),
);
