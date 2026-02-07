import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

/**
 * GET /api/subreddits/enriched?subs=collegesluts,LegalTeens,TittyDrop
 * 
 * Returns rules + mod network data for a batch of subreddits.
 * Used by the Subreddit Picker to enrich table rows without N+1 queries.
 */

const RULES_FILE = path.join(process.cwd(), 'data', 'sub-rules.json');
const MOD_FILE = path.join(process.cwd(), 'data', 'mod-network.json');

let cachedRules: Record<string, any> | null = null;
let cachedMods: any | null = null;

function loadRules(): Record<string, any> {
  if (cachedRules) return cachedRules;
  try {
    cachedRules = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8'));
  } catch {
    cachedRules = {};
  }
  return cachedRules!;
}

function loadMods(): any {
  if (cachedMods) return cachedMods;
  try {
    cachedMods = JSON.parse(fs.readFileSync(MOD_FILE, 'utf8'));
  } catch {
    cachedMods = { subreddits: {}, moderators: {} };
  }
  return cachedMods;
}

function getModRisk(subName: string, modData: any): { level: 'safe' | 'caution' | 'high'; connectedCount: number; sharedMods: string[] } {
  const subKey = Object.keys(modData.subreddits || {}).find(
    s => s.toLowerCase() === subName.toLowerCase()
  );
  
  if (!subKey || !modData.subreddits[subKey]) {
    return { level: 'safe', connectedCount: 0, sharedMods: [] };
  }
  
  const mods = modData.subreddits[subKey].filter(
    (m: string) => m !== 'AutoModerator' && m !== 'BotDefense' && 
                   m !== 'RepostSleuthBot' && m !== 'MAGIC_EYE_BOT' &&
                   m !== 'NsfwNinjaBot' && m !== 'DuplicateDestroyer' &&
                   m !== 'ModeratelyUsefulBot' && m !== '6Gag_Bot' &&
                   m !== 'community-home' && m !== 'Bang_Bang_Mod'
  );
  
  const connectedSubs = new Set<string>();
  const sharedHumanMods: string[] = [];
  
  for (const mod of mods) {
    const otherSubs = (modData.moderators[mod] || []).filter((s: string) => s !== subKey);
    if (otherSubs.length > 0) {
      sharedHumanMods.push(mod);
      otherSubs.forEach((s: string) => connectedSubs.add(s));
    }
  }
  
  const count = connectedSubs.size;
  const level = count === 0 ? 'safe' : count <= 5 ? 'caution' : 'high';
  
  return { level, connectedCount: count, sharedMods: sharedHumanMods };
}

function getRuleSummary(subName: string, rules: Record<string, any>): any | null {
  const data = rules[subName] || 
    rules[Object.keys(rules).find(k => k.toLowerCase() === subName.toLowerCase()) || ''];
  
  if (!data?.parsed) return null;
  
  const p = data.parsed;
  return {
    watermarkBanned: p.watermark_policy === 'Not allowed',
    watermarkRequired: p.watermark_policy === 'Required',
    sellingBanned: p.selling_allowed === false,
    verificationRequired: p.verification_required === true,
    verificationEncouraged: data.raw_scores?.verification === 2,
    ocRequired: p.oc_required === true,
    postingFrequency: p.posting_frequency || null,
    titleRequirements: p.title_requirements || null,
    minKarma: p.min_karma || null,
    minAge: p.min_account_age || null,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const subsParam = searchParams.get('subs');
  
  if (!subsParam) {
    return NextResponse.json(
      { error: 'Missing ?subs= parameter. Provide comma-separated sub names.' },
      { status: 400 }
    );
  }
  
  const subNames = subsParam.split(',').map(s => s.trim()).filter(Boolean).slice(0, 100);
  
  const rules = loadRules();
  const modData = loadMods();
  
  const enriched: Record<string, {
    rules: any | null;
    modRisk: { level: string; connectedCount: number; sharedMods: string[] };
    isActive: boolean;
  }> = {};
  
  // The 101 active subs from Google Sheets
  const ACTIVE_SUBS = new Set([
    "LickableStarfish", "PerfectPussy", "asshole_closeup", "largeclit", "sexypineapples",
    "amateurslutsgonewild", "Gonewild18", "booty", "ForeverTeens", "GymGirlsNSFW",
    "Nude1819", "LegalTeens", "Dressed2Naked", "BeautifulAndNaked", "BrilliantPussy",
    "happygirls", "18_22", "Freethenipss", "Slut", "UniversityGirls",
    "GirlsGW", "BornToBeFucked", "SexPositionsNSFW", "HotWetPussy", "hugelabialove",
    "ThickchicksGW", "Nomakeupxxx", "EdibleVagina", "Creaming", "Booty_Lovers",
    "SideLips", "Exotic_Women", "darkasshole", "18_19", "UniverseBeauties",
    "collegesluts", "GirlsShowering", "TeenGirlsLover", "stockingfetish", "facesittinglovers",
    "SexyButClothed", "PussyPerfectionX", "fishnets", "TittyDrop", "ButtholeSpokes",
    "NudeNonNude", "AssholesHD", "topless", "SwipeToStrip", "youngpussylips",
    "pussyaddicts", "FeetInYourFace", "pussy_perfection", "naked", "bellissima",
    "dadwouldbeproud", "tiktoknsfw", "breedmedaddy", "nude_selfie", "fitnakedgirls",
    "barelylegalteens", "stripgirls", "Needyassholes", "weirdboobs", "RateMyAss_",
    "sluts", "BoobsNation", "bigareolas", "asshole", "MilkerWorld",
    "largemilkers", "thong", "BigTitsButClothed", "BestChest", "StretchedUdder",
    "RealAmateursGoneWild", "BootyGW", "sexylooking", "anything_goes_nsfw", "AmIFuckWorthy",
    "YourNewFavoriteGirl", "hymenaltagsgw", "HungryButts", "trimmedshavedbush", "fuckdoll",
    "SkinnyStarlets", "ClitsAndVulvasOnly", "Beautifulbaldpussy", "bigbrownassholes", "Spreadopenpussies",
    "assgirls", "JizzedToThiss", "StinkyStarfish", "DaddysLilGirl", "genzgirlsnsfw",
    "OnlyShavedGirls", "ShowingAsshole", "ButtsAndBareFeet", "SitOnYourFace", "abnormaltits",
    "latinaAdmirer"
  ].map(s => s.toLowerCase()));
  
  for (const name of subNames) {
    enriched[name] = {
      rules: getRuleSummary(name, rules),
      modRisk: getModRisk(name, modData),
      isActive: ACTIVE_SUBS.has(name.toLowerCase()),
    };
  }
  
  return NextResponse.json({ enriched });
}
