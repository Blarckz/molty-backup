#!/usr/bin/env node
/**
 * Analyze title patterns from scraped top posts
 * Generates title-analysis.json and title-templates.json
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const INPUT_FILE = path.join(DATA_DIR, 'top-posts.json');
const ANALYSIS_FILE = path.join(DATA_DIR, 'title-analysis.json');
const TEMPLATES_FILE = path.join(DATA_DIR, 'title-templates.json');

// Body part keywords for pattern detection
const BODY_PARTS = [
  'ass', 'booty', 'butt', 'pussy', 'tits', 'boobs', 'titties', 'nipples',
  'areolas', 'clit', 'lips', 'thighs', 'feet', 'soles', 'toes', 'hole',
  'asshole', 'body', 'curves', 'hips', 'waist', 'chest', 'breasts',
  'labia', 'vulva', 'milkers', 'udders', 'nips'
];

// Action verbs common in NSFW titles
const ACTION_VERBS = [
  'fuck', 'eat', 'lick', 'suck', 'breed', 'smash', 'pound', 'cum',
  'taste', 'grab', 'squeeze', 'spank', 'spread', 'ride', 'sit',
  'rate', 'enjoy', 'worship', 'handle', 'use', 'devour', 'bury'
];

// Emoji pattern
const EMOJI_REGEX = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{200D}\u{20E3}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}]/gu;

// Sub focus mapping (what body part each sub primarily focuses on)
const SUB_FOCUS = {
  'LickableStarfish': 'asshole', 'PerfectPussy': 'pussy', 'asshole_closeup': 'asshole',
  'largeclit': 'clit', 'sexypineapples': 'general', 'amateurslutsgonewild': 'general',
  'Gonewild18': 'general', 'booty': 'ass', 'ForeverTeens': 'general', 'GymGirlsNSFW': 'body',
  'Nude1819': 'general', 'LegalTeens': 'general', 'Dressed2Naked': 'general',
  'BeautifulAndNaked': 'general', 'BrilliantPussy': 'pussy', 'happygirls': 'general',
  '18_22': 'general', 'Freethenipss': 'nipples', 'Slut': 'general', 'UniversityGirls': 'general',
  'GirlsGW': 'general', 'BornToBeFucked': 'general', 'SexPositionsNSFW': 'general',
  'HotWetPussy': 'pussy', 'hugelabialove': 'labia', 'ThickchicksGW': 'curves',
  'Nomakeupxxx': 'general', 'EdibleVagina': 'pussy', 'Creaming': 'pussy',
  'Booty_Lovers': 'ass', 'SideLips': 'labia', 'Exotic_Women': 'general',
  'darkasshole': 'asshole', '18_19': 'general', 'UniverseBeauties': 'general',
  'collegesluts': 'general', 'GirlsShowering': 'general', 'TeenGirlsLover': 'general',
  'stockingfetish': 'legs', 'facesittinglovers': 'ass', 'SexyButClothed': 'general',
  'PussyPerfectionX': 'pussy', 'fishnets': 'legs', 'TittyDrop': 'tits',
  'ButtholeSpokes': 'asshole', 'NudeNonNude': 'general', 'AssholesHD': 'asshole',
  'topless': 'tits', 'SwipeToStrip': 'general', 'youngpussylips': 'pussy',
  'pussyaddicts': 'pussy', 'FeetInYourFace': 'feet', 'pussy_perfection': 'pussy',
  'naked': 'general', 'bellissima': 'general', 'dadwouldbeproud': 'general',
  'tiktoknsfw': 'general', 'breedmedaddy': 'general', 'nude_selfie': 'general',
  'fitnakedgirls': 'body', 'barelylegalteens': 'general', 'stripgirls': 'general',
  'Needyassholes': 'asshole', 'weirdboobs': 'tits', 'RateMyAss_': 'ass',
  'sluts': 'general', 'BoobsNation': 'tits', 'bigareolas': 'areolas',
  'asshole': 'asshole', 'MilkerWorld': 'tits', 'largemilkers': 'tits',
  'thong': 'ass', 'BigTitsButClothed': 'tits', 'BestChest': 'tits',
  'StretchedUdder': 'tits', 'RealAmateursGoneWild': 'general', 'BootyGW': 'ass',
  'sexylooking': 'general', 'anything_goes_nsfw': 'general', 'AmIFuckWorthy': 'general',
  'YourNewFavoriteGirl': 'general', 'hymenaltagsgw': 'pussy', 'HungryButts': 'ass',
  'trimmedshavedbush': 'pussy', 'fuckdoll': 'general', 'SkinnyStarlets': 'body',
  'ClitsAndVulvasOnly': 'clit', 'Beautifulbaldpussy': 'pussy', 'bigbrownassholes': 'asshole',
  'Spreadopenpussies': 'pussy', 'assgirls': 'ass', 'JizzedToThiss': 'general',
  'StinkyStarfish': 'asshole', 'DaddysLilGirl': 'general', 'genzgirlsnsfw': 'general',
  'OnlyShavedGirls': 'pussy', 'ShowingAsshole': 'asshole', 'ButtsAndBareFeet': 'ass',
  'SitOnYourFace': 'ass', 'abnormaltits': 'tits', 'latinaAdmirer': 'general'
};

function analyzeTitle(title) {
  const lower = title.toLowerCase();
  const features = {
    length: title.length,
    wordCount: title.split(/\s+/).length,
    isQuestion: /\?/.test(title),
    hasEmoji: EMOJI_REGEX.test(title),
    emojiCount: (title.match(EMOJI_REGEX) || []).length,
    isFirstPerson: /\b(i |i'm|my |me |myself)\b/i.test(title),
    isThirdPerson: /\b(she|her |this girl|this babe)\b/i.test(title),
    isSecondPerson: /\b(you |your |you're)\b/i.test(title),
    hasBodyPart: BODY_PARTS.some(bp => lower.includes(bp)),
    bodyPartsFound: BODY_PARTS.filter(bp => lower.includes(bp)),
    hasAction: ACTION_VERBS.some(v => lower.includes(v)),
    actionsFound: ACTION_VERBS.filter(v => lower.includes(v)),
    hasAge: /\b1[89]|20|21|22\b/.test(title),
    hasExclamation: /!/.test(title),
    isAllCaps: title === title.toUpperCase() && title.length > 3,
    startsWithQuestion: /^(do |would |can |should |who |what |how |is |are |did |have |wanna )/i.test(title),
    hasRating: /\b(rate|1-10|out of 10|\/10)\b/i.test(title),
    hasBracketed: /\[.*?\]|\(.*?\)/.test(title),
    isShort: title.length < 30,
    isMedium: title.length >= 30 && title.length <= 60,
    isLong: title.length > 60
  };
  return features;
}

function getTopWords(titles, minCount = 3) {
  const stopWords = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'shall', 'can', 'to', 'of', 'in', 'for',
    'on', 'with', 'at', 'by', 'from', 'as', 'into', 'about', 'like',
    'through', 'after', 'over', 'between', 'out', 'up', 'down', 'off',
    'and', 'but', 'or', 'so', 'if', 'then', 'than', 'that', 'this',
    'it', 'its', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he',
    'she', 'her', 'his', 'they', 'them', 'their', 'what', 'which',
    'who', 'when', 'where', 'why', 'how', 'all', 'each', 'every',
    'both', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
    'not', 'only', 'same', 'too', 'very', 'just', 'because', 'but',
    'while', 'until', 'am', 'im', 'ive', 'dont', 'get', 'got'
  ]);

  const wordCounts = {};
  for (const title of titles) {
    const words = title.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    for (const word of words) {
      if (word.length > 1 && !stopWords.has(word)) {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
      }
    }
  }

  return Object.entries(wordCounts)
    .filter(([_, count]) => count >= minCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word, count]) => ({ word, count }));
}

function generateTemplates(sub, posts, analysis) {
  const templates = [];
  const focus = SUB_FOCUS[sub] || 'general';
  const patterns = analysis.dominantPatterns;

  // Based on dominant patterns, generate templates
  if (patterns.includes('first_person') && patterns.includes('question')) {
    templates.push(
      `Do you like my {body_part}? 😘`,
      `Would you {action} my {body_part}?`,
      `Can I be your favorite {descriptor}?`,
      `What would you do if I showed you my {body_part}?`
    );
  }

  if (patterns.includes('first_person') && !patterns.includes('question')) {
    templates.push(
      `I love showing off my {body_part}`,
      `Just a {descriptor} showing off`,
      `My {body_part} needs attention 😈`,
      `Felt cute, had to show my {body_part}`
    );
  }

  if (patterns.includes('question') && patterns.includes('second_person')) {
    templates.push(
      `Would you {action} me?`,
      `Think you could handle this {body_part}?`,
      `Wanna see what's underneath?`,
      `You like what you see? 😏`
    );
  }

  if (patterns.includes('rating')) {
    templates.push(
      `Rate my {body_part} 1-10`,
      `How's my {body_part} looking?`,
      `Be honest, what do you think of my {body_part}?`
    );
  }

  if (patterns.includes('emoji_heavy')) {
    templates.push(
      `{body_part} reveal 😍🔥`,
      `Good morning ☀️ here's my {body_part}`,
      `💕 Hope this makes your day better`
    );
  }

  if (patterns.includes('age_mention')) {
    templates.push(
      `{age}yo showing off my {body_part}`,
      `Just turned {age}, here's my first post`,
      `{age} and already this {adjective}`
    );
  }

  if (patterns.includes('short_punchy')) {
    templates.push(
      `{body_part} check ✅`,
      `Like my {body_part}?`,
      `{body_part}. That's it.`
    );
  }

  // If we have too few, add generic high-performers
  if (templates.length < 5) {
    const generics = [
      `Do you appreciate a good {body_part}?`,
      `Showing you my {body_part} 😘`,
      `Hope you like my {body_part}`,
      `My {body_part} is waiting for you`,
      `Would you {action} this?`
    ];
    for (const g of generics) {
      if (templates.length >= 10) break;
      if (!templates.includes(g)) templates.push(g);
    }
  }

  // Focus-specific templates
  if (focus === 'ass' || focus === 'asshole') {
    templates.push(`Would you eat my {body_part}?`);
  } else if (focus === 'tits') {
    templates.push(`Titty drop for you 😘`);
  } else if (focus === 'pussy') {
    templates.push(`She's wet and ready 💦`);
  } else if (focus === 'feet') {
    templates.push(`My {body_part} need some love 🦶`);
  }

  return templates.slice(0, 10);
}

function analyzeSub(sub, posts) {
  if (!posts || posts.length === 0) {
    return null;
  }

  const titles = posts.map(p => p.title);
  const scores = posts.map(p => p.score);
  const features = titles.map(t => analyzeTitle(t));

  // Aggregate features
  const totalPosts = posts.length;
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalPosts);
  const avgTitleLength = Math.round(titles.reduce((a, t) => a + t.length, 0) / totalPosts);
  const avgWordCount = Math.round(features.reduce((a, f) => a + f.wordCount, 0) / totalPosts);

  const questionPct = features.filter(f => f.isQuestion).length / totalPosts;
  const emojiPct = features.filter(f => f.hasEmoji).length / totalPosts;
  const firstPersonPct = features.filter(f => f.isFirstPerson).length / totalPosts;
  const thirdPersonPct = features.filter(f => f.isThirdPerson).length / totalPosts;
  const secondPersonPct = features.filter(f => f.isSecondPerson).length / totalPosts;
  const bodyPartPct = features.filter(f => f.hasBodyPart).length / totalPosts;
  const actionPct = features.filter(f => f.hasAction).length / totalPosts;
  const agePct = features.filter(f => f.hasAge).length / totalPosts;
  const ratingPct = features.filter(f => f.hasRating).length / totalPosts;
  const shortPct = features.filter(f => f.isShort).length / totalPosts;
  const exclamationPct = features.filter(f => f.hasExclamation).length / totalPosts;

  // Score by title length buckets
  const shortScores = posts.filter((_, i) => features[i].isShort).map(p => p.score);
  const medScores = posts.filter((_, i) => features[i].isMedium).map(p => p.score);
  const longScores = posts.filter((_, i) => features[i].isLong).map(p => p.score);

  const avgShortScore = shortScores.length > 0 ? Math.round(shortScores.reduce((a, b) => a + b, 0) / shortScores.length) : 0;
  const avgMedScore = medScores.length > 0 ? Math.round(medScores.reduce((a, b) => a + b, 0) / medScores.length) : 0;
  const avgLongScore = longScores.length > 0 ? Math.round(longScores.reduce((a, b) => a + b, 0) / longScores.length) : 0;

  // Score by question vs statement
  const questionScores = posts.filter((_, i) => features[i].isQuestion).map(p => p.score);
  const statementScores = posts.filter((_, i) => !features[i].isQuestion).map(p => p.score);
  const avgQuestionScore = questionScores.length > 0 ? Math.round(questionScores.reduce((a, b) => a + b, 0) / questionScores.length) : 0;
  const avgStatementScore = statementScores.length > 0 ? Math.round(statementScores.reduce((a, b) => a + b, 0) / statementScores.length) : 0;

  // Dominant patterns
  const dominantPatterns = [];
  if (firstPersonPct > 0.4) dominantPatterns.push('first_person');
  if (thirdPersonPct > 0.3) dominantPatterns.push('third_person');
  if (secondPersonPct > 0.3) dominantPatterns.push('second_person');
  if (questionPct > 0.3) dominantPatterns.push('question');
  if (emojiPct > 0.4) dominantPatterns.push('emoji_heavy');
  if (bodyPartPct > 0.4) dominantPatterns.push('body_part_mention');
  if (actionPct > 0.3) dominantPatterns.push('action_verb');
  if (agePct > 0.2) dominantPatterns.push('age_mention');
  if (ratingPct > 0.15) dominantPatterns.push('rating');
  if (shortPct > 0.5) dominantPatterns.push('short_punchy');
  if (exclamationPct > 0.3) dominantPatterns.push('exclamatory');

  // Content type distribution
  const contentTypes = {};
  for (const p of posts) {
    contentTypes[p.content_type] = (contentTypes[p.content_type] || 0) + 1;
  }

  // Top words
  const topWords = getTopWords(titles, 2);

  // Top 5 titles by score
  const topTitles = [...posts]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(p => ({ title: p.title, score: p.score }));

  return {
    subreddit: sub,
    focus: SUB_FOCUS[sub] || 'general',
    totalPosts,
    avgTopScore: avgScore,
    maxScore: Math.max(...scores),
    avgTitleLength,
    avgWordCount,
    patterns: {
      questionPct: Math.round(questionPct * 100),
      emojiPct: Math.round(emojiPct * 100),
      firstPersonPct: Math.round(firstPersonPct * 100),
      thirdPersonPct: Math.round(thirdPersonPct * 100),
      secondPersonPct: Math.round(secondPersonPct * 100),
      bodyPartMentionPct: Math.round(bodyPartPct * 100),
      actionVerbPct: Math.round(actionPct * 100),
      ageMentionPct: Math.round(agePct * 100),
      ratingRequestPct: Math.round(ratingPct * 100),
      exclamationPct: Math.round(exclamationPct * 100)
    },
    scoreByLength: {
      short: { avgScore: avgShortScore, count: shortScores.length },
      medium: { avgScore: avgMedScore, count: medScores.length },
      long: { avgScore: avgLongScore, count: longScores.length }
    },
    scoreByType: {
      question: { avgScore: avgQuestionScore, count: questionScores.length },
      statement: { avgScore: avgStatementScore, count: statementScores.length }
    },
    dominantPatterns,
    contentTypes,
    topWords,
    topTitles
  };
}

function main() {
  console.log('📊 Title Analyzer — Processing scraped data\n');

  if (!fs.existsSync(INPUT_FILE)) {
    console.error('❌ No top-posts.json found. Run scrape-top-posts.js first.');
    process.exit(1);
  }

  const allPosts = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  const analysis = {};
  const templates = {};
  let totalPosts = 0;
  let subsWithData = 0;

  for (const [sub, posts] of Object.entries(allPosts)) {
    const subAnalysis = analyzeSub(sub, posts);
    if (subAnalysis) {
      analysis[sub] = subAnalysis;
      totalPosts += posts.length;
      subsWithData++;

      // Generate templates
      const subTemplates = generateTemplates(sub, posts, subAnalysis);
      templates[sub] = {
        avgTopScore: subAnalysis.avgTopScore,
        avgTitleLength: subAnalysis.avgTitleLength,
        focus: subAnalysis.focus,
        patterns: subAnalysis.dominantPatterns,
        templates: subTemplates,
        topTitles: subAnalysis.topTitles.map(t => t.title)
      };
    }
  }

  // Global analysis
  const globalAnalysis = {
    totalPosts,
    totalSubs: subsWithData,
    scrapedAt: new Date().toISOString(),
    avgScoreAcrossAll: Math.round(
      Object.values(analysis).reduce((a, s) => a + s.avgTopScore, 0) / subsWithData
    ),
    patternFrequency: {}
  };

  // Count pattern frequency across all subs
  const patternCounts = {};
  for (const a of Object.values(analysis)) {
    for (const p of a.dominantPatterns) {
      patternCounts[p] = (patternCounts[p] || 0) + 1;
    }
  }
  globalAnalysis.patternFrequency = Object.entries(patternCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([pattern, count]) => ({ pattern, count, pct: Math.round(count / subsWithData * 100) }));

  const fullAnalysis = {
    global: globalAnalysis,
    bySubreddit: analysis
  };

  fs.writeFileSync(ANALYSIS_FILE, JSON.stringify(fullAnalysis, null, 2));
  fs.writeFileSync(TEMPLATES_FILE, JSON.stringify(templates, null, 2));

  console.log(`✅ Analysis complete!`);
  console.log(`   📊 ${totalPosts} posts from ${subsWithData} subs`);
  console.log(`   📁 ${ANALYSIS_FILE}`);
  console.log(`   📁 ${TEMPLATES_FILE}`);

  // Print top 5 subs by score
  const topSubs = Object.entries(analysis)
    .sort((a, b) => b[1].avgTopScore - a[1].avgTopScore)
    .slice(0, 5);

  console.log(`\n🏆 Top 5 subs by avg score:`);
  for (const [sub, data] of topSubs) {
    console.log(`   r/${sub}: avg ${data.avgTopScore}, patterns: [${data.dominantPatterns.join(', ')}]`);
    console.log(`   Templates: ${templates[sub].templates.slice(0, 3).join(' | ')}`);
  }

  // Print global patterns
  console.log(`\n📈 Most common patterns across all subs:`);
  for (const p of globalAnalysis.patternFrequency) {
    console.log(`   ${p.pattern}: ${p.count} subs (${p.pct}%)`);
  }
}

main();
