import { BOOK_BY_OSIS, SHELF_BAYS } from './bibleBooks';
import type { SpineAtlasSpec } from '../scene/proceduralTextures';

export interface TranslationEditionSpec {
  slug: string;
  short: string;
  name: string;
  badgeColor: string;
}

export const TRANSLATION_EDITIONS: TranslationEditionSpec[] = [
  { slug: 'kjv', short: 'KJV', name: 'King James Version', badgeColor: '#d9b45a' },
  { slug: 'web', short: 'WEB', name: 'World English Bible', badgeColor: '#86b58f' },
  { slug: 'asv', short: 'ASV', name: 'American Standard Version', badgeColor: '#7ea8c4' },
  { slug: 'dra', short: 'DRA', name: 'Douay-Rheims', badgeColor: '#c98572' },
  { slug: 'geneva1599', short: 'GEN', name: 'Geneva Bible 1599', badgeColor: '#b796cc' },
];

export interface UprightBookVolume {
  id: string;
  atlasSpecId: string;
  osis: string;
  bookName: string;
  chapter: number;
  chapterLabel?: string;
  translation: string;
  translationShort: string;
  translationName: string;
  leatherColor: string;
  position: [number, number, number];
  rotationY: number;
  size: [number, number, number]; // width, height, depth
  shelfLabel: string;
}

interface EditionSeed {
  osis: string;
  chapter: number;
  chapterLabel?: string;
  translation: TranslationEditionSpec;
  leatherTintOffset?: number;
}

const FEATURED_CHAPTERS: Record<string, Array<{ ch: number; label: string }>> = {
  Gen: [
    { ch: 1, label: 'Creation' },
    { ch: 12, label: 'Abrahamic Call' },
    { ch: 22, label: 'Moriah' },
    { ch: 37, label: 'Joseph' },
  ],
  Exod: [
    { ch: 3, label: 'Burning Bush' },
    { ch: 12, label: 'Passover' },
    { ch: 14, label: 'Red Sea' },
    { ch: 20, label: 'Ten Commandments' },
  ],
  Deut: [
    { ch: 6, label: 'Shema' },
    { ch: 30, label: 'Choose Life' },
  ],
  Josh: [{ ch: 1, label: 'Be Strong' }],
  Ruth: [{ ch: 1, label: 'Loyalty' }],
  '1Sam': [{ ch: 17, label: 'David & Goliath' }],
  '1Kgs': [{ ch: 18, label: 'Mount Carmel' }],
  Job: [
    { ch: 19, label: 'My Redeemer' },
    { ch: 38, label: 'Out of the Whirlwind' },
  ],
  Ps: [
    { ch: 1, label: 'Blessed Man' },
    { ch: 19, label: 'Heavens Declare' },
    { ch: 23, label: 'Good Shepherd' },
    { ch: 27, label: 'Light & Salvation' },
    { ch: 46, label: 'Mighty Fortress' },
    { ch: 51, label: 'Create a Clean Heart' },
    { ch: 91, label: 'Under His Wings' },
    { ch: 100, label: 'Enter With Praise' },
    { ch: 103, label: 'Bless the Lord' },
    { ch: 119, label: 'Lamp Unto My Feet' },
    { ch: 121, label: 'My Help' },
    { ch: 139, label: 'Fearfully Made' },
    { ch: 145, label: 'Great Is the Lord' },
    { ch: 150, label: 'Let Everything Praise' },
  ],
  Prov: [
    { ch: 3, label: 'Trust in the Lord' },
    { ch: 31, label: 'Wisdom & Virtue' },
  ],
  Eccl: [
    { ch: 3, label: 'A Time for Everything' },
    { ch: 12, label: 'Whole Duty' },
  ],
  Isa: [
    { ch: 6, label: 'Holy, Holy, Holy' },
    { ch: 9, label: 'Prince of Peace' },
    { ch: 40, label: 'Wait Upon the Lord' },
    { ch: 53, label: 'Suffering Servant' },
    { ch: 55, label: 'Waters of Life' },
  ],
  Jer: [{ ch: 29, label: 'Plans of Hope' }],
  Dan: [
    { ch: 3, label: 'Fiery Furnace' },
    { ch: 6, label: 'Lions’ Den' },
  ],
  Mic: [{ ch: 6, label: 'Walk Humbly' }],
  Hab: [{ ch: 2, label: 'Live by Faith' }],
  Matt: [
    { ch: 5, label: 'Beatitudes' },
    { ch: 6, label: 'Lord’s Prayer' },
    { ch: 11, label: 'Come Unto Me' },
    { ch: 28, label: 'Great Commission' },
  ],
  Mark: [{ ch: 4, label: 'Peace, Be Still' }],
  Luke: [
    { ch: 2, label: 'Nativity' },
    { ch: 10, label: 'Good Samaritan' },
    { ch: 15, label: 'Prodigal Son' },
  ],
  John: [
    { ch: 1, label: 'The Eternal Word' },
    { ch: 3, label: 'Born Again' },
    { ch: 10, label: 'Good Shepherd' },
    { ch: 14, label: 'Way, Truth, Life' },
    { ch: 15, label: 'True Vine' },
  ],
  Acts: [
    { ch: 2, label: 'Pentecost' },
    { ch: 9, label: 'Damascus Road' },
  ],
  Rom: [
    { ch: 5, label: 'Justified by Faith' },
    { ch: 8, label: 'More Than Conquerors' },
    { ch: 12, label: 'Living Sacrifice' },
  ],
  '1Cor': [
    { ch: 13, label: 'Supremacy of Love' },
    { ch: 15, label: 'Resurrection' },
  ],
  Gal: [{ ch: 5, label: 'Fruit of the Spirit' }],
  Eph: [
    { ch: 2, label: 'Saved by Grace' },
    { ch: 6, label: 'Armor of God' },
  ],
  Phil: [{ ch: 4, label: 'Peace of God' }],
  Col: [{ ch: 1, label: 'Image of God' }],
  Heb: [{ ch: 11, label: 'Hall of Faith' }],
  Jas: [{ ch: 1, label: 'Ask for Wisdom' }],
  '1John': [{ ch: 4, label: 'God Is Love' }],
  Rev: [
    { ch: 1, label: 'Alpha & Omega' },
    { ch: 21, label: 'New Jerusalem' },
    { ch: 22, label: 'River of Life' },
  ],
};

const ARCHIVE_EXTRA_BOOKS: Record<string, string[]> = {
  'W4-N': ['Gen', 'Ps', 'Isa', 'Jer', 'Dan', 'Mic', 'Zech', 'Mal'],
  'E3-N': ['Matt', 'John', 'Rom', '1Cor', 'Eph', 'Phil', 'Heb', 'Rev'],
};

const LEATHER_PALETTE = [
  '#5d231d', // oxblood
  '#2d3f35', // deep cedar green
  '#283446', // midnight navy
  '#4e3322', // antique chestnut
  '#4c2b3e', // royal plum
  '#5c4324', // burnished bronze
  '#382820', // dark espresso
];

const SUB_BAY_CENTERS = [-2.87, -0.96, 0.96, 2.87];
const TIER_Y_BASES = [0.46, 2.06, 2.88]; // Shelf plank tops: plinth (0.44), mid (2.02), upper (2.84)

function buildShelfVolumesAndSpecs(): {
  volumes: UprightBookVolume[];
  specs: SpineAtlasSpec[];
} {
  const volumes: UprightBookVolume[] = [];
  const specMap = new Map<string, SpineAtlasSpec>();

  for (const bay of SHELF_BAYS) {
    const bayBooks =
      bay.books.length > 0 ? bay.books : (ARCHIVE_EXTRA_BOOKS[bay.id] ?? ['Ps']);

    // Build ordered edition pool for this bay:
    // 1. All 5 translations for each book in the bay
    // 2. Notable chapter editions across multiple translations
    const pool: EditionSeed[] = [];

    for (const osis of bayBooks) {
      for (const tr of TRANSLATION_EDITIONS) {
        pool.push({ osis, chapter: 1, translation: tr });
      }
    }

    // Add featured chapters across translations (especially rich in Psalms/Wisdom, Law, Gospels, Epistles)
    for (const osis of bayBooks) {
      const chapters = FEATURED_CHAPTERS[osis];
      if (!chapters) continue;
      for (const chInfo of chapters) {
        const editionsToAdd =
          osis === 'Ps' && (chInfo.ch === 23 || chInfo.ch === 119)
            ? TRANSLATION_EDITIONS.slice(0, 3)
            : TRANSLATION_EDITIONS.slice(0, 2);
        for (const tr of editionsToAdd) {
          pool.push({
            osis,
            chapter: chInfo.ch,
            chapterLabel: chInfo.label,
            translation: tr,
          });
        }
      }
    }

    // Place 5 interactive folio volumes per sub-bay across 3 upright tiers = 60 volumes per bay face
    const zOffset = bay.face === 'south' ? 0.25 : -0.25;
    const rotY = bay.face === 'south' ? 0 : Math.PI;

    let poolCursor = 0;
    TIER_Y_BASES.forEach((tierBaseY, tierIdx) => {
      SUB_BAY_CENTERS.forEach((subCenter, subIdx) => {
        const booksInSubBay = 5;
        const stepX = 0.22;
        const startX = -((booksInSubBay - 1) * stepX) / 2;

        for (let i = 0; i < booksInSubBay; i++) {
          const seed = pool[poolCursor % pool.length];
          poolCursor += 1;

          const meta = BOOK_BY_OSIS[seed.osis];
          if (!meta) continue;

          // Keep unique SpineAtlasSpec per (osis, chapterBadge, translation) so total atlases stay compact
          const chBadge = seed.chapter > 1 || seed.chapterLabel ? `${seed.chapter}` : undefined;
          const specId = `${seed.osis}:${chBadge ?? 'all'}:${seed.translation.slug}`;

          const leatherIdx =
            (meta.id + TRANSLATION_EDITIONS.findIndex((t) => t.slug === seed.translation.slug)) %
            LEATHER_PALETTE.length;
          const leatherColor = LEATHER_PALETTE[leatherIdx];

          if (!specMap.has(specId)) {
            specMap.set(specId, {
              id: specId,
              spineTitle: meta.name,
              chapterBadge: chBadge,
              translationShort: seed.translation.short,
              translationColor: seed.translation.badgeColor,
              leatherColor,
            });
          }

          // Varied realistic height & thickness
          const h = 0.34 + ((meta.id + i + tierIdx) % 4) * 0.018;
          const w = 0.145 + ((i + subIdx) % 2) * 0.016;
          const d = 0.28;

          const x = bay.centerX + subCenter + startX + i * stepX;
          const y = tierBaseY + h / 2;
          const z = bay.shelfZ + zOffset;

          volumes.push({
            id: `vol:${bay.id}:t${tierIdx}:s${subIdx}:b${i}:${seed.osis}:${seed.chapter}:${seed.translation.slug}`,
            atlasSpecId: specId,
            osis: seed.osis,
            bookName: meta.name,
            chapter: seed.chapter,
            chapterLabel: seed.chapterLabel,
            translation: seed.translation.slug,
            translationShort: seed.translation.short,
            translationName: seed.translation.name,
            leatherColor,
            position: [x, y, z],
            rotationY: rotY,
            size: [w, h, d],
            shelfLabel: bay.label,
          });
        }
      });
    });
  }

  return { volumes, specs: Array.from(specMap.values()) };
}

const BUILT = buildShelfVolumesAndSpecs();

export const UPRIGHT_SHELF_VOLUMES: UprightBookVolume[] = BUILT.volumes;
export const SPINE_ATLAS_SPECS: SpineAtlasSpec[] = BUILT.specs;
