#!/usr/bin/env node
/**
 * tag-subreddits.js
 * 
 * Reads socialrise-subreddits.json (108K subs), filters to public+restricted NSFW subs,
 * and applies content focus tags based on keyword matching on name + description.
 * 
 * Output: data/subreddits-tagged.json
 * 
 * Content focus tags (from user's workflow):
 *   Ass, Asshole, Pussy, Clit, Wet Pussy, Opened pussy, Boobs, Feet, Gym, Strip,
 *   Full body, Full body - Non naked, Panties reveal, From below, Titty drop,
 *   Shower, Stockings/Tall socks
 * 
 * Plus additional useful tags:
 *   Cosplay, MILF, Petite, Thick/Curvy, Asian, Latina, Ebony, Redhead, Blonde,
 *   Amateur, Lesbian, Anal, Blowjob/Oral, Couples, OnlyFans/Promo, Tattoo/Alt,
 *   College/Young, Lingerie, Selfies/Nude, GoneWild, Hentai/Drawn, Bondage/BDSM,
 *   Outdoor/Public, Creampie, Cumshot, Face, Hair, Yoga Pants/Leggings
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const INPUT_FILE = path.join(DATA_DIR, 'socialrise-subreddits.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'subreddits-tagged.json');

// ── Tag definitions ──────────────────────────────────────────────────────────
// Each tag has: keywords (match in name OR description), and optional
// nameOnly keywords (only match in subreddit name to avoid false positives).
// All matching is case-insensitive.
// 
// "boundary" means the keyword must appear as a word boundary (not inside another word)
// e.g. "ass" should NOT match "class" or "massage"

const TAG_RULES = [
  // ── Primary content focus tags (user's workflow) ──
  {
    tag: 'Ass',
    // Only match clearly ass-focused terms. Use nameOnly for sub names.
    keywords: ['booty', 'bootypic', 'bootygw', 'bigass', 'pawg', 'datass', 'twerk', 'twerking', 'bubble butt'],
    boundaryKeywords: [],
    nameOnly: ['ass', 'asses', 'asstastic', 'thiccass', 'phatass', 'fatass', 'niceass', 'bigbooty', 'assinthong', 'asshole_behind', 'butts', 'buttplug'],
    nameExclude: ['class', 'bass', 'mass', 'grass', 'passage', 'massage', 'compass', 'assassin', 'assist', 'assemble', 'assign', 'assert', 'assess', 'asset', 'associate', 'assume', 'assure', 'assault', 'assembly', 'sassy', 'embassy', 'idiotsincar', 'crasshumor', 'amitheasshole', 'assholedesign', 'aitah', 'thalassophobia', 'thalasso', 'hassle'],
    exclude: [],
  },
  {
    tag: 'Asshole',
    keywords: ['asshole', 'butthole', 'anus', 'spreadem', 'rosebud'],
    boundaryKeywords: ['gape', 'gaping'],
    exclude: ['assholedesign', 'amitheasshole', 'aitah'],
  },
  {
    tag: 'Pussy',
    keywords: ['pussy', 'vagina', 'vulva', 'labia', 'cameltoe'],
    boundaryKeywords: [],
    exclude: ['pussycat', 'octopussy'],
  },
  {
    tag: 'Clit',
    keywords: ['clit', 'clitoris', 'clitoral'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Wet Pussy',
    keywords: ['wetpussy', 'wet pussy', 'grool'],
    boundaryKeywords: [],
    nameOnly: ['juicyasians', 'drippingpussy', 'soakingwet'],
    exclude: [],
  },
  {
    tag: 'Opened Pussy',
    keywords: ['spreadpussy', 'spread pussy', 'open pussy', 'pussy spread', 'gaping pussy', 'labia spread'],
    boundaryKeywords: [],
    nameOnly: ['innie', 'simps', 'butterflywings', 'labiagw', 'godpussy'],
    nameExclude: ['thesimpsons', 'simpsons', 'simpsonsmeme'],
    exclude: [],
  },
  {
    tag: 'Boobs',
    keywords: ['boob', 'boobs', 'tits', 'titty', 'titties', 'busty', 'bigboobs', 'bigtits', 'tittie', 'cleavage', 'juggs', 'jugs', 'areola', 'nipple', 'nipples', 'sideboob', 'underboob'],
    boundaryKeywords: [],
    nameOnly: ['breasts', 'breastenvy', 'rack'],
    exclude: ['breastfeed', 'breastcancer', 'parenting', 'breastmilk', 'getstudying', 'rackspace'],
  },
  {
    tag: 'Feet',
    keywords: ['footfetish', 'feetpics', 'footjob', 'toering', 'footworship'],
    boundaryKeywords: [],
    nameOnly: ['feet', 'feetpic', 'toes', 'soles', 'footfetish', 'feetlovers', 'buttsandbarefeet'],
    nameExclude: ['football', 'footage', 'footprint', 'footer', 'footnote', 'fleetfeet', 'skiing', 'combatfootage', 'fantasyfootball'],
    exclude: [],
  },
  {
    tag: 'Gym',
    keywords: ['fitgirl', 'fitnude', 'hardbod', 'fitbod', 'fitnakedgirl'],
    boundaryKeywords: ['gym', 'athletic'],
    nameOnly: ['fitness', 'crossfit', 'workout', 'musclegirl', 'bodybuilding', 'flexing'],
    nameExclude: ['writingprompt', 'outdoor', 'strengthtraining', 'bodyweightfitness', 'xxfitness', 'beginnerfitness'],
    exclude: [],
  },
  {
    tag: 'Strip',
    keywords: ['striptease', 'undress', 'undressing', 'stripping', 'stripclub', 'onoff', 'on_off', 'on/off', 'dressedundressed', 'dressed_undressed'],
    boundaryKeywords: [],
    nameOnly: ['stripgirls', 'strippers', 'stripper'],
    exclude: ['stripe', 'comic strip', 'comic', 'landing strip'],
  },
  {
    tag: 'Full Body',
    keywords: ['gonewild', 'fullnude', 'fullbody', 'nudeselfi', 'nudity', 'naturis', 'birthday suit'],
    boundaryKeywords: [],
    nameOnly: ['nude', 'nudes', 'naked', 'collegesluts', 'realgirls'],
    nameExclude: ['nudecolor', 'nudelip'],
    exclude: [],
  },
  {
    tag: 'Full Body - Non Naked',
    keywords: ['nonnude', 'non nude', 'gentlemanboner'],
    boundaryKeywords: [],
    nameOnly: ['celebhub', 'gentlemanboners', 'prettyaltgirls', 'prettygirls', 'sfw', 'sundress', 'clothed'],
    nameExclude: ['malefashionadvice', 'femalefashionadvice', 'streetwear', 'expectation', 'nsfw'],
    exclude: ['fashion advice', 'malefashion', 'femalefashion'],
  },
  {
    tag: 'Panties Reveal',
    keywords: ['panties', 'panty', 'upskirt', 'thong', 'pantypeel', 'pantypull', 'pantydrop', 'pantie', 'knickers', 'boyshorts', 'gstring', 'g-string'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'From Below',
    keywords: ['frombelow', 'from below', 'upskirt', 'bottomview', 'lookingup', 'facesitting'],
    boundaryKeywords: [],
    nameOnly: ['pov'],
    nameExclude: ['povertyfinance', 'pointofview', 'povray'],
    exclude: ['poverty'],
  },
  {
    tag: 'Titty Drop',
    keywords: ['tittydrop', 'titty drop', 'titdrop', 'boobdrop', 'boob drop', 'biggerthanexpected', 'biggerthanyouthought', 'brareveal', 'flashtits', 'titsout'],
    boundaryKeywords: [],
    nameOnly: ['braless', 'nobra', 'bralessinmotion'],
    exclude: [],
  },
  {
    tag: 'Shower',
    keywords: ['showering', 'soapy', 'wetbody', 'wetgirl'],
    boundaryKeywords: [],
    nameOnly: ['shower', 'showers', 'bathtub', 'hottub', 'jacuzzi', 'showergirl', 'girlsshowering', 'bathtime'],
    nameExclude: ['showerthought', 'babyshower'],
    exclude: ['shower thought'],
  },
  {
    tag: 'Stockings/Tall Socks',
    keywords: ['stocking', 'stockings', 'thighhigh', 'thigh high', 'kneesock', 'knee sock', 'garter', 'pantyhose', 'fishnets', 'fishnet', 'legwear', 'hosiery'],
    boundaryKeywords: ['nylon', 'tights'],
    exclude: [],
  },

  // ── Additional useful tags ──
  {
    tag: 'Cosplay',
    keywords: ['cosplay', 'cosplaygirl', 'cosplaynude'],
    boundaryKeywords: [],
    nameOnly: ['egirl', 'e-girl'],
    exclude: [],
  },
  {
    tag: 'MILF',
    keywords: ['milf', 'cougar', 'hotwife', 'hotmom'],
    boundaryKeywords: ['mature'],
    nameOnly: ['olderyounger'],
    nameExclude: ['mommit', 'mom_irl'],
    exclude: ['immature'],
  },
  {
    tag: 'Petite',
    keywords: ['petite', 'smalltits', 'spinner'],
    boundaryKeywords: ['skinny', 'tiny'],
    nameOnly: ['slim'],
    exclude: [],
  },
  {
    tag: 'Thick/Curvy',
    keywords: ['curvy', 'thicc', 'bbw', 'chubby', 'plussize', 'voluptuous', 'pawg', 'phat', 'wide hip'],
    boundaryKeywords: ['thick'],
    exclude: ['thicket', 'thickness'],
  },
  {
    tag: 'Asian',
    keywords: ['asian', 'japanese', 'korean', 'chinese', 'thai', 'filipina', 'pinay'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Latina',
    keywords: ['latina', 'hispanic', 'brazilian', 'colombian'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Ebony',
    keywords: ['ebony', 'darksin', 'blackgirl', 'melanin'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Redhead',
    keywords: ['redhead', 'ginger', 'redhair', 'red hair'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Blonde',
    keywords: ['blonde', 'blondes'],
    boundaryKeywords: [],
    nameOnly: ['blond'],
    nameExclude: [],
    exclude: [],
  },
  {
    tag: 'Brunette',
    keywords: ['brunette', 'brunettes', 'darkhair'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Amateur',
    keywords: ['amateur', 'homemade', 'realcouple', 'realgirl', 'nextdoor', 'next door'],
    boundaryKeywords: [],
    nameOnly: ['girlfriend', 'exgirl'],
    exclude: [],
  },
  {
    tag: 'Lesbian',
    keywords: ['lesbian', 'lesbians', 'girlgirl', 'girl on girl', 'girlongirl', 'sapphic'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'Anal',
    keywords: ['analsex', 'buttplug', 'butt plug', 'analplug'],
    boundaryKeywords: ['anal'],
    exclude: ['analysis', 'analog', 'analogy', 'analytics', 'analyst'],
  },
  {
    tag: 'Blowjob/Oral',
    keywords: ['blowjob', 'deepthroat', 'fellatio', 'facefuck', 'throatpie'],
    boundaryKeywords: [],
    nameOnly: ['oral', 'bj'],
    nameExclude: ['oralhealth', 'oralcare', 'bjj'],
    exclude: [],
  },
  {
    tag: 'Couples',
    keywords: ['hotwife', 'hotcouple', 'swinger', 'cuckold', 'wifeshare'],
    boundaryKeywords: ['couple', 'couples'],
    nameOnly: ['wife', 'hubby'],
    nameExclude: ['midwife', 'housewife'],
    exclude: [],
  },
  {
    tag: 'OnlyFans/Promo',
    keywords: ['onlyfans', 'fansly', 'camgirl', 'manyvids'],
    boundaryKeywords: [],
    nameOnly: ['promo', 'promote'],
    exclude: [],
  },
  {
    tag: 'Tattoo/Alt',
    keywords: ['tattoo', 'tatted', 'inked', 'altgirl', 'suicidegirl'],
    boundaryKeywords: ['goth', 'punk'],
    nameOnly: ['emo', 'pierced', 'piercing'],
    exclude: [],
  },
  {
    tag: 'College/Young',
    keywords: ['collegeslut', 'youngadult', 'coed', 'co-ed'],
    boundaryKeywords: ['college', 'dorm'],
    nameOnly: ['teen', 'student', 'sorority', 'freshman'],
    nameExclude: ['teenag', 'teenagers'],
    exclude: [],
  },
  {
    tag: 'Lingerie',
    keywords: ['lingerie', 'corset', 'babydoll', 'bodystocking', 'bralette', 'seethrough', 'see through'],
    boundaryKeywords: [],
    nameOnly: ['lace', 'sheer'],
    nameExclude: ['lacemaking', 'shoelace'],
    exclude: [],
  },
  {
    tag: 'Selfies/Nude',
    keywords: ['selfie', 'mirrorselfie', 'mirrorshot', 'bathroomselfie', 'nsfwselfie', 'nudeselfie'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'GoneWild',
    keywords: ['gonewild', 'gone wild'],
    boundaryKeywords: [],
    nameOnly: ['gw', 'gwild'],
    nameExclude: [],
    exclude: [],
  },
  {
    tag: 'Hentai/Drawn',
    keywords: ['hentai', 'rule34', 'r34', 'ecchi', 'lewd art', 'nsfw art'],
    boundaryKeywords: [],
    nameOnly: ['anime', 'sfm'],
    nameExclude: ['anime_irl', 'animemes', 'animemusic', 'animesuggest', 'animewallpaper'],
    exclude: [],
  },
  {
    tag: 'Bondage/BDSM',
    keywords: ['bondage', 'bdsm', 'submissive', 'dominat', 'domme', 'femdom', 'handcuff', 'restrained'],
    boundaryKeywords: ['kinky', 'kink'],
    nameOnly: ['fetish'],
    nameExclude: [],
    exclude: [],
  },
  {
    tag: 'Outdoor/Public',
    keywords: ['exhibitionist', 'flasher', 'flashing', 'publicnude', 'holdthemoan'],
    boundaryKeywords: [],
    nameOnly: ['outdoor', 'realpublicnudity', 'publicflash'],
    nameExclude: ['outdoors', 'outdoorgear', 'publicfreakout', 'publicpolicy'],
    exclude: ['public policy', 'public health', 'publicfreakout'],
  },
  {
    tag: 'Creampie',
    keywords: ['creampie', 'cream pie', 'cuminsid', 'cum inside', 'knockedup'],
    boundaryKeywords: [],
    nameOnly: ['breeding', 'bred', 'impregnate'],
    nameExclude: ['dogbreeding', 'plantbreeding', 'horsebreeding', 'cattlebreeding', 'animalbreeding'],
    exclude: [],
  },
  {
    tag: 'Cumshot',
    keywords: ['cumshot', 'cumslut', 'cumtarget', 'bukkake'],
    boundaryKeywords: ['jizz'],
    nameOnly: ['cum', 'cumon', 'tribute', 'facial'],
    nameExclude: ['cucumber', 'cumulus', 'document', 'circumstance', 'cumming', 'facialcare', 'facialrecognition'],
    exclude: [],
  },
  {
    tag: 'Face',
    keywords: ['prettyface', 'eyecontact'],
    boundaryKeywords: [],
    nameOnly: ['faceporn', 'prettyeyes', 'faceandboobs', 'lipsthatgrip'],
    exclude: [],
  },
  {
    tag: 'Hair',
    keywords: [],
    boundaryKeywords: [],
    nameOnly: ['hairporn', 'shorthairedhotties', 'curlyhair', 'hairypussy', 'ponytail', 'pigtail'],
    exclude: [],
  },
  {
    tag: 'Yoga Pants/Leggings',
    keywords: ['yogapant', 'yoga pant', 'legging', 'spandex', 'lycra', 'tightpant', 'tight pant', 'activewear'],
    boundaryKeywords: [],
    exclude: [],
  },
  {
    tag: 'POV',
    keywords: [],
    boundaryKeywords: [],
    nameOnly: ['pov'],
    nameExclude: ['povertyfinance', 'povray'],
    exclude: [],
  },
  {
    tag: 'Interracial',
    keywords: ['interracial', 'bmwf', 'wmaf', 'bwwm', 'mixedrace'],
    boundaryKeywords: ['bbc'],
    exclude: [],
  },
  {
    tag: 'Threesome/Group',
    keywords: ['threesome', 'threeway', 'gangbang', 'orgy', 'foursome'],
    boundaryKeywords: ['ffm', 'mfm'],
    exclude: [],
  },
  {
    tag: 'Toys',
    keywords: ['dildo', 'vibrator', 'sextoy', 'lovense'],
    boundaryKeywords: [],
    nameOnly: ['dildos', 'sextoys'],
    exclude: [],
  },
  {
    tag: 'Hairy',
    keywords: ['hairypuss', 'unshaved'],
    boundaryKeywords: ['hairy', 'bush'],
    nameOnly: [],
    exclude: ['ambush', 'bushcraft', 'bushy'],
  },
];

// ── Helper functions ──────────────────────────────────────────────────────────

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build compiled matchers for each tag rule (for performance)
function compileRules(rules) {
  return rules.map(rule => {
    // Build exclude regex (for combined text)
    const excludeRegex = rule.exclude && rule.exclude.length > 0
      ? new RegExp(rule.exclude.map(e => escapeRegex(e)).join('|'), 'i')
      : null;

    // Build name-exclude regex (check against name only)
    const nameExcludeRegex = rule.nameExclude && rule.nameExclude.length > 0
      ? new RegExp(rule.nameExclude.map(e => escapeRegex(e)).join('|'), 'i')
      : null;

    // Build keyword regex (substring match in combined text)
    const keywordRegex = rule.keywords && rule.keywords.length > 0
      ? new RegExp(rule.keywords.map(k => escapeRegex(k)).join('|'), 'i')
      : null;

    // Build boundary keyword regex (word boundary match in combined text)
    const boundaryRegex = rule.boundaryKeywords && rule.boundaryKeywords.length > 0
      ? new RegExp(rule.boundaryKeywords.map(k => `\\b${escapeRegex(k)}\\b`).join('|'), 'i')
      : null;

    // Build name-only keyword regex (match only in subreddit name)
    const nameOnlyRegex = rule.nameOnly && rule.nameOnly.length > 0
      ? new RegExp(rule.nameOnly.map(k => escapeRegex(k)).join('|'), 'i')
      : null;

    return {
      tag: rule.tag,
      keywordRegex,
      boundaryRegex,
      nameOnlyRegex,
      excludeRegex,
      nameExcludeRegex,
    };
  });
}

function tagSubreddit(sub, compiledRules) {
  const tags = [];
  const name = (sub.name || '').toLowerCase();
  const desc = (sub.description || '').toLowerCase();
  const title = (sub.title || '').toLowerCase();
  const combined = `${name} ${title} ${desc}`;

  for (const rule of compiledRules) {
    let matched = false;

    // Check name-only keywords (match only in subreddit name)
    if (!matched && rule.nameOnlyRegex && rule.nameOnlyRegex.test(name)) {
      // But check if name is in the exclude list
      if (rule.nameExcludeRegex && rule.nameExcludeRegex.test(name)) {
        // Name matches an exclude pattern — skip
      } else {
        matched = true;
      }
    }

    // Check regular keywords (substring match in combined text)
    if (!matched && rule.keywordRegex && rule.keywordRegex.test(combined)) {
      // Check exclusions on combined text
      if (rule.excludeRegex && rule.excludeRegex.test(combined)) {
        // excluded
      } else {
        matched = true;
      }
    }

    // Check boundary keywords (word boundary match in combined text)
    if (!matched && rule.boundaryRegex && rule.boundaryRegex.test(combined)) {
      if (rule.excludeRegex && rule.excludeRegex.test(combined)) {
        // excluded
      } else {
        matched = true;
      }
    }

    if (matched) {
      tags.push(rule.tag);
    }
  }

  return tags;
}

function extractMeta(sub) {
  const desc = (sub.description || '').toLowerCase();
  const name = (sub.name || '').toLowerCase();
  const combined = `${name} ${desc}`;

  return {
    verificationRequired: /verif/i.test(combined) || (sub.verification && sub.verification >= 5),
    selfPromoFriendly: /promo|onlyfans|fansly|sell|advertis|market/i.test(combined) || (sub.selling && sub.selling >= 3),
    originalContentOnly: /\boc\b|original content|oc only/i.test(combined),
    noMen: /no (men|male|guy|dick|cock)|women only|girls only|female only/i.test(combined),
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────

function main() {
  console.log('Loading subreddit data...');
  const raw = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf-8'));
  console.log(`Loaded ${raw.length} total subreddits`);

  // Filter: public or restricted, skip banned/null/private/gold_only/noexist/gated
  const allowed = raw.filter(s => 
    s.status === 'public' || s.status === 'restricted'
  );
  console.log(`After filtering to public+restricted: ${allowed.length}`);

  // Compile tag rules
  const compiledRules = compileRules(TAG_RULES);

  // Tag each subreddit
  let taggedCount = 0;
  const tagDistribution = {};
  
  const results = allowed.map(sub => {
    const tags = tagSubreddit(sub, compiledRules);
    const meta = extractMeta(sub);

    if (tags.length > 0) taggedCount++;
    tags.forEach(t => { tagDistribution[t] = (tagDistribution[t] || 0) + 1; });

    return {
      name: sub.name,
      subscribers: sub.subscribers,
      title: sub.title || '',
      description: sub.description || '',
      nsfw: true, // all from socialrise are NSFW-related
      status: sub.status,
      tags,
      meta,
      verification: sub.verification,
      selling: sub.selling,
      rules_count: sub.rules_count,
    };
  });

  // Sort by subscribers descending
  results.sort((a, b) => b.subscribers - a.subscribers);

  // Save
  console.log(`\nWriting ${results.length} subreddits to ${OUTPUT_FILE}...`);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));

  // ── Report ──────────────────────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════');
  console.log('            TAGGING REPORT');
  console.log('═══════════════════════════════════════════════\n');
  console.log(`Total subreddits processed: ${results.length}`);
  console.log(`Subreddits with ≥1 tag:     ${taggedCount} (${(taggedCount/results.length*100).toFixed(1)}%)`);
  console.log(`Subreddits with 0 tags:     ${results.length - taggedCount}`);

  // Tag distribution sorted by count
  const sortedTags = Object.entries(tagDistribution).sort((a, b) => b[1] - a[1]);
  console.log('\n── Tag Distribution ──');
  console.log(`${'Tag'.padEnd(30)} ${'Count'.padStart(7)} ${'%'.padStart(7)}`);
  console.log('─'.repeat(46));
  sortedTags.forEach(([tag, count]) => {
    console.log(`${tag.padEnd(30)} ${String(count).padStart(7)} ${(count/results.length*100).toFixed(1).padStart(6)}%`);
  });

  // Top 5 subs per PRIMARY content focus tag
  const primaryTags = [
    'Ass', 'Asshole', 'Pussy', 'Clit', 'Wet Pussy', 'Opened Pussy',
    'Boobs', 'Feet', 'Gym', 'Strip', 'Full Body', 'Full Body - Non Naked',
    'Panties Reveal', 'From Below', 'Titty Drop', 'Shower', 'Stockings/Tall Socks'
  ];

  console.log('\n── Top 5 Subreddits per Content Focus Tag ──\n');
  primaryTags.forEach(tag => {
    const matching = results.filter(s => s.tags.includes(tag)).slice(0, 5);
    if (matching.length === 0) return;
    console.log(`\n📌 ${tag} (${tagDistribution[tag] || 0} subs):`);
    matching.forEach((s, i) => {
      const subs = s.subscribers >= 1000000 
        ? `${(s.subscribers/1000000).toFixed(1)}M` 
        : s.subscribers >= 1000 
          ? `${(s.subscribers/1000).toFixed(0)}K`
          : String(s.subscribers);
      console.log(`   ${i+1}. r/${s.name} (${subs} subs)`);
    });
  });

  // Multi-tag stats
  const multiTagCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  results.forEach(s => {
    const bucket = Math.min(s.tags.length, 10);
    multiTagCounts[bucket]++;
  });
  console.log('\n── Tags per Subreddit Distribution ──');
  multiTagCounts.forEach((count, i) => {
    if (count > 0) {
      console.log(`  ${i} tags: ${count} subs (${(count/results.length*100).toFixed(1)}%)`);
    }
  });

  // Meta stats
  const metaStats = { verificationRequired: 0, selfPromoFriendly: 0, originalContentOnly: 0, noMen: 0 };
  results.forEach(s => {
    Object.keys(metaStats).forEach(k => { if (s.meta[k]) metaStats[k]++; });
  });
  console.log('\n── Meta Tags ──');
  Object.entries(metaStats).forEach(([k, v]) => {
    console.log(`  ${k}: ${v} subs`);
  });

  console.log(`\n✅ Done! Output: ${OUTPUT_FILE}`);
  console.log(`   File size: ${(fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(1)} MB`);
}

main();
