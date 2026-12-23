import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOURCE_VERSIONS = join(ROOT, 'bible-data-main', 'bible-data-main', 'versions');
const DEST_BIBLE = join(ROOT, 'public', 'bible');

const BUNDLED_TRANSLATIONS = [
  { lang: 'en', slug: 'kjv' },
  { lang: 'en', slug: 'web' },
  { lang: 'en', slug: 'asv' },
  { lang: 'en', slug: 'dra' },
  { lang: 'en', slug: 'geneva1599' },
];

function main() {
  if (!existsSync(SOURCE_VERSIONS)) {
    console.error(`Bible dataset not found at: ${SOURCE_VERSIONS}`);
    process.exit(1);
  }

  mkdirSync(DEST_BIBLE, { recursive: true });
  const manifest = [];

  for (const { lang, slug } of BUNDLED_TRANSLATIONS) {
    const srcDir = join(SOURCE_VERSIONS, lang, slug);
    const dstDir = join(DEST_BIBLE, slug);

    if (!existsSync(srcDir)) {
      console.warn(`Skipping missing version ${lang}/${slug}`);
      continue;
    }

    mkdirSync(join(dstDir, 'books'), { recursive: true });
    cpSync(join(srcDir, 'metadata.json'), join(dstDir, 'metadata.json'));
    cpSync(join(srcDir, `${slug}.json`), join(dstDir, `${slug}.json`));
    cpSync(join(srcDir, 'books'), join(dstDir, 'books'), { recursive: true });

    const meta = JSON.parse(readFileSync(join(srcDir, 'metadata.json'), 'utf8'));
    manifest.push({
      slug: meta.slug,
      shortName: meta.shortName,
      name: meta.name,
      language: meta.language,
      year: meta.year,
      license: meta.license,
      licenseNote: meta.licenseNote,
      attribution: meta.attribution,
      stats: meta.stats,
    });
  }

  writeFileSync(join(DEST_BIBLE, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`Synced ${manifest.length} public-domain Bible translations to public/bible/`);
}

main();
