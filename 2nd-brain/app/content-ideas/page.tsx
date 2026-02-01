'use client';

import { useState } from 'react';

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

  const generateIdeas = () => {
    setGenerating(true);
    
    const newIdeas: Idea[] = [];
    const usedHooks = new Set<string>();
    
    for (let i = 0; i < 5; i++) {
      // Pick random hook
      let hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
      while (usedHooks.has(hook)) {
        hook = HOOKS[Math.floor(Math.random() * HOOKS.length)];
      }
      usedHooks.add(hook);
      
      // Pick random format
      const format = FORMATS[Math.floor(Math.random() * FORMATS.length)];
      
      // Generate concept based on niche
      const niche = selectedNiche || NICHES[Math.floor(Math.random() * NICHES.length)];
      const concepts = [
        `${niche} tip that went viral`,
        `My ${niche.toLowerCase()} routine revealed`,
        `${niche} mistakes everyone makes`,
        `How to level up your ${niche.toLowerCase()}`,
        `${niche} secrets from the pros`,
        `What nobody tells you about ${niche.toLowerCase()}`,
        `${niche} on a budget`,
        `The ${niche.toLowerCase()} trend that's taking over`,
      ];
      
      newIdeas.push({
        id: `idea-${Date.now()}-${i}`,
        hook: hook.replace('[X]', niche.toLowerCase()),
        concept: concepts[Math.floor(Math.random() * concepts.length)],
        format: `${format.emoji} ${format.name}`,
        trending: Math.random() > 0.6,
      });
    }
    
    setTimeout(() => {
      setIdeas(newIdeas);
      setGenerating(false);
    }, 500);
  };

  const copyIdea = (idea: Idea) => {
    const text = `Hook: ${idea.hook}\nConcept: ${idea.concept}\nFormat: ${idea.format}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💡</span>
            <h1 className="text-lg font-bold">Content Ideas</h1>
          </div>
          <a href="/home" className="text-gray-400 hover:text-white text-sm">← Home</a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Niche Selector */}
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Select Niche (optional)</label>
          <div className="flex flex-wrap gap-2">
            {NICHES.map(niche => (
              <button
                key={niche}
                onClick={() => setSelectedNiche(selectedNiche === niche ? '' : niche)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                  selectedNiche === niche
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {niche}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={generateIdeas}
          disabled={generating}
          className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
            generating
              ? 'bg-gray-700 text-gray-400'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
          }`}
        >
          {generating ? '✨ Generating...' : '🎲 Generate 5 Ideas'}
        </button>

        {/* Ideas List */}
        {ideas.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
              Generated Ideas
            </h2>
            
            {ideas.map((idea, i) => (
              <div 
                key={idea.id}
                className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30 relative"
              >
                {/* Number badge */}
                <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center font-bold">
                  {i + 1}
                </div>

                {/* Trending badge */}
                {idea.trending && (
                  <span className="absolute top-3 right-3 text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full">
                    🔥 Trending Format
                  </span>
                )}

                <div className="space-y-3 pt-2">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Hook</p>
                    <p className="text-lg font-medium">{idea.hook}</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Concept</p>
                    <p className="text-gray-300">{idea.concept}</p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm bg-gray-700/50 px-3 py-1 rounded-full">
                      {idea.format}
                    </span>
                    
                    <button
                      onClick={() => copyIdea(idea)}
                      className="text-sm text-gray-400 hover:text-white"
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Format Guide */}
        <div className="bg-gray-800/20 rounded-2xl p-5 border border-gray-700/30">
          <h3 className="font-semibold mb-4">📚 Format Guide</h3>
          <div className="grid grid-cols-2 gap-3">
            {FORMATS.map(format => (
              <div key={format.name} className="flex items-center gap-2 text-sm">
                <span>{format.emoji}</span>
                <div>
                  <p className="font-medium">{format.name}</p>
                  <p className="text-xs text-gray-500">{format.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
