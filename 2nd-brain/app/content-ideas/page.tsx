'use client';

import { useState } from 'react';
import { Lightbulb, Sparkles, Copy, Check } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

interface Idea {
  id: string;
  hook: string;
  concept: string;
  format: string;
  trending: boolean;
}

const HOOKS = [
  "POV: You're a [X] who just discovered...",
  "Nobody talks about this but...",
  "The secret to [X] that nobody tells you",
  "I tried [X] for 30 days and here's what happened",
  "Reply to @user - Here's the truth about [X]",
  "Things that just hit different:",
  "How I went from [A] to [B] in [time]",
  "Stop scrolling if you [condition]",
  "This hack changed my life",
  "Why is no one talking about this?",
  "Wait for it...",
  "This is your sign to [action]",
  "Hot take: [controversial opinion]",
  "Unpopular opinion but [X]",
  "Day [N] of [challenge/habit]",
];

const FORMATS = [
  { name: "Tutorial", emoji: "📚", desc: "Step-by-step how-to" },
  { name: "Before/After", emoji: "✨", desc: "Transformation reveal" },
  { name: "POV", emoji: "👀", desc: "First-person perspective" },
  { name: "Storytime", emoji: "📖", desc: "Personal narrative" },
  { name: "Trend Hop", emoji: "🔥", desc: "Use trending audio/format" },
  { name: "List", emoji: "📝", desc: "Top X things about..." },
  { name: "Day in Life", emoji: "🌅", desc: "Lifestyle content" },
  { name: "Challenge", emoji: "💪", desc: "Try something for X days" },
  { name: "Reaction", emoji: "😱", desc: "React to something viral" },
  { name: "Duet/Stitch", emoji: "🎭", desc: "Respond to another video" },
];

const NICHES = [
  "Fashion", "Beauty", "Fitness", "Food", "Travel", "Tech", "Finance",
  "Lifestyle", "Comedy", "Education", "Motivation", "Art", "Music",
  "Gaming", "Pets", "Parenting", "DIY", "Relationships",
];

export default function ContentIdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [selectedNiche, setSelectedNiche] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const generateIdeas = () => {
    setGenerating(true);
    const newIdeas: Idea[] = [];
    const usedHooks = new Set<string>();

    for (let i = 0; i < 5; i++) {
      let hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
      while (usedHooks.has(hook)) hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
      usedHooks.add(hook);

      const format = FORMATS[Math.floor(Math.random() * FORMATS.length)];
      const niche = selectedNiche || NICHES[Math.floor(Math.random() * NICHES.length)];
      const concepts = [
        `${niche} tip that went viral`, `My ${niche.toLowerCase()} routine revealed`,
        `${niche} mistakes everyone makes`, `How to level up your ${niche.toLowerCase()}`,
        `${niche} secrets from the pros`, `What nobody tells you about ${niche.toLowerCase()}`,
        `${niche} on a budget`, `The ${niche.toLowerCase()} trend that's taking over`,
      ];

      newIdeas.push({
        id: `idea-${Date.now()}-${i}`,
        hook: hook.replace('[X]', niche.toLowerCase()),
        concept: concepts[Math.floor(Math.random() * concepts.length)],
        format: `${format.emoji} ${format.name}`,
        trending: Math.random() > 0.6,
      });
    }

    setTimeout(() => { setIdeas(newIdeas); setGenerating(false); }, 500);
  };

  const copyIdea = (idea: Idea) => {
    const text = `Hook: ${idea.hook}\nConcept: ${idea.concept}\nFormat: ${idea.format}`;
    navigator.clipboard.writeText(text);
    setCopied(idea.id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <DashboardLayout title="Content Ideas" subtitle="Generate reel concepts & hooks">
      <div className="max-w-3xl space-y-6">
        {/* Niche Selector */}
        <div className="glass-static p-5 animate-fade-in-up">
          <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3 block">Select Niche (optional)</label>
          <div className="flex flex-wrap gap-2">
            {NICHES.map(niche => (
              <button
                key={niche}
                onClick={() => setSelectedNiche(selectedNiche === niche ? '' : niche)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  selectedNiche === niche
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                    : 'bg-white/[.02] text-gray-500 border-[var(--border-muted)] hover:text-gray-300 hover:border-[var(--border)]'
                }`}
              >{niche}</button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={generateIdeas}
          disabled={generating}
          className={`w-full py-4 rounded-2xl font-semibold text-base transition-all ${
            generating
              ? 'bg-[var(--bg-elevated)] text-gray-500'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-500/20'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <Sparkles size={18} className={generating ? 'animate-spin' : ''} />
            {generating ? 'Generating...' : 'Generate 5 Ideas'}
          </span>
        </button>

        {/* Ideas List */}
        {ideas.length > 0 && (
          <div className="space-y-3 stagger">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Generated Ideas</h2>
            {ideas.map((idea, i) => (
              <div key={idea.id} className="glass p-5 relative animate-fade-in-up group">
                {/* Number badge */}
                <div className="absolute -top-2 -left-2 w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-purple-500/30">
                  {i + 1}
                </div>

                {idea.trending && (
                  <span className="absolute top-3 right-3 text-[10px] bg-orange-500/15 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/25 font-medium">
                    🔥 Trending
                  </span>
                )}

                <div className="space-y-3 pt-1">
                  <div>
                    <p className="text-[10px] text-gray-600 uppercase tracking-wider font-bold">Hook</p>
                    <p className="text-base font-medium text-white">{idea.hook}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-600 uppercase tracking-wider font-bold">Concept</p>
                    <p className="text-sm text-gray-300">{idea.concept}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs bg-white/[.04] px-3 py-1 rounded-lg text-gray-400">{idea.format}</span>
                    <button
                      onClick={() => copyIdea(idea)}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-purple-400 transition-colors"
                    >
                      {copied === idea.id ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                      {copied === idea.id ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Format Guide */}
        <div className="glass-static p-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb size={16} className="text-purple-400" />
            <h3 className="text-sm font-semibold text-white">Format Guide</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {FORMATS.map(format => (
              <div key={format.name} className="flex items-center gap-2.5 text-sm">
                <span className="text-lg">{format.emoji}</span>
                <div>
                  <p className="text-xs font-medium text-white">{format.name}</p>
                  <p className="text-[10px] text-gray-500">{format.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
