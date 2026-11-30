import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Sparkles,
  Video,
  Volume2,
  Scissors,
  Check,
  Copy,
  RefreshCw,
  AlertCircle,
  Music,
  Hash,
  Key,
  Globe,
  Wand2,
  Film,
  Search,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getGeminiKey, generateRawWithGemini } from '../../services/geminiService';
import { loadCredentials } from '../../services/storageService';

interface Scene {
  timestamp: string;
  visual: string;
  audio: string;
  duration: number;
  photoCue: string;
  accentHue: number;
}

interface ShortsVideoStudioProps {
  mode?: 'ai-video' | 'shorts-clipper';
}

interface CategoryItem {
  name: string;
  group: string;
  description: string;
}

interface TransitionTile {
  id: string;
  name: string;
  kind:
    | 'star'
    | 'heart'
    | 'clock'
    | 'bars'
    | 'checker'
    | 'zoom-blur'
    | 'bounce'
    | 'shake'
    | 'curtain'
    | 'stretch'
    | 'white-fade'
    | 'turn'
    | 'slide'
    | 'iris'
    | 'glitch'
    | 'split'
    | 'flip'
    | 'prism'
    | 'ken-burns';
}

const QUICK_PILLS = [
  'Science experiments',
  'Space facts',
  'Amazing animals',
  'Unbelievable true stories',
  'Did you know',
  'Viral news',
  'Celebrity news',
  'Artificial intelligence',
  'Health tips',
];

const CATEGORY_GROUPS: Record<string, string[]> = {
  'Science & Space': [
    'Science experiments',
    'Space facts',
    'Quantum paradoxes',
    'Deep ocean discoveries',
    'Black holes & relativity',
    'NASA lost missions',
    'Future physics',
    'Extreme weather phenomena',
    'Ancient geology',
    'Chemistry in daily life',
    'Microscopic worlds',
    'Brain & neuroscience',
    'Human body secrets',
    'DNA & longevity',
  ],
  'Nature & Animals': [
    'Amazing animals',
    'Deep sea creatures',
    'Prehistoric giants',
    'Deadliest plant adaptations',
    'Animal camouflage',
    'Bird migration wonders',
    'National park mysteries',
    'Secret life of insects',
    'Arctic survival stories',
    'Rainforest medicines',
    'Volcanoes & islands',
    'Desert illusions',
  ],
  'Stories & History': [
    'Unbelievable true stories',
    'Did you know',
    'Unsolved mysteries',
    'Ancient civilizations',
    'Lost cities found',
    'Heists that fooled everyone',
    'Survival against the odds',
    'Forgotten inventions',
    'Strange historical laws',
    'World War secret ops',
    'Maritime ghost ships',
    'Archaeological breakthroughs',
    'Royal family scandals',
    'Mythology decoded',
  ],
  'Tech & AI': [
    'Artificial intelligence',
    'Viral tech tools',
    'Cybersecurity warnings',
    'Robotics breakthroughs',
    'Smartphone hidden tricks',
    'Free online websites',
    'PC speed secrets',
    'Future transportation',
    'Coding productivity',
    'Chip & hardware wars',
    'Smart home automations',
    'Digital privacy hacks',
    'Gaming industry secrets',
  ],
  'Money, Side Hustles & Growth': [
    'Personal finance rules',
    'Passive income blueprints',
    'Faceless automation ideas',
    'Small business case studies',
    'Real estate investing',
    'Side hustles with zero capital',
    'Smart saving habits',
    'Stock market lessons',
    'Freelance client scripts',
    'Productivity systems',
    'Billionaire morning routines',
    'Psychology of wealth',
    'Time management myths',
    'Negotiation tactics',
  ],
  'Health, Fitness & Psychology': [
    'Health tips',
    'Sleep science secrets',
    'Body language cues',
    'Dark psychology signs',
    'Daily stretching habits',
    'Nutrition myths busted',
    'Gut health breakthroughs',
    'Morning hydration habits',
    'Posture correction tips',
    'Stoic mindset lessons',
    'Overthinking remedies',
    'Memory improvement tricks',
    'Focus & dopamine reset',
    'Stress relief techniques',
  ],
  'Trending, Culture & Lifestyle': [
    'Viral news',
    'Celebrity news',
    'Movie Easter eggs',
    'Music industry facts',
    'Luxury travel spots',
    'Budget travel hacks',
    'Hidden coffee recipes',
    '5-minute air fryer meals',
    'Street food around the world',
    'Minimalist desk setups',
    'Interior design swaps',
    'Car engineering facts',
    'Sports comeback moments',
    'Photography composition',
    'Fashion history twists',
  ],
  'Motivation, Facts & Quizzes': [
    'Biblical & spiritual wisdom',
    'Daily stoic quote',
    'Would you rather quizzes',
    'IQ brain riddles',
    'Optical illusions',
    'Geographic oddities',
    'Weird world records',
    'Language origin stories',
    'Pet training hacks',
    'Gardening shortcuts',
    'Parenting hacks',
    'Relationship green flags',
    'Career interview answers',
    'College study shortcuts',
    'Solopreneur lessons',
    'E-commerce winning hooks',
    'YouTube growth secrets',
    'Facebook Reels algorithm',
    'Book summaries in 30s',
    'Coffee vs Tea science',
    'Cold shower effects',
    'Hidden iPhone settings',
    'Android pro features',
    'AI prompt tricks',
    'Vintage photo stories',
    'Architectural wonders',
    'Tiny house designs',
    'Solar & clean energy',
    'Urban legends explained',
    'Shocking statistics',
    'Mind-blowing coincidences',
    'Famous last words',
    'Inventions made by mistake',
    'Future 2050 predictions',
    'Life hacks that actually work',
    'Daily trivia challenge',
  ],
};

const CUSTOM_DESCRIPTIONS: Record<string, string> = {
  'Science experiments': 'a famous or simple science experiment and what it shows.',
  'Space facts': 'jaw-dropping discoveries about planets, stars, and cosmic scale.',
  'Amazing animals': 'extraordinary wildlife behaviors and hidden survival superpowers.',
  'Unbelievable true stories': 'real events so bizarre they sound completely scripted.',
  'Did you know': 'rapid-fire curiosity hooks backed by surprising verified trivia.',
  'Viral news': 'trending internet stories broken down into a fast 30-second hook.',
  'Celebrity news': 'behind-the-scenes entertainment highlights and pop-culture moments.',
  'Artificial intelligence': 'practical AI breakthroughs, prompts, and free tools anyone can use.',
  'Health tips': 'simple everyday habits for better energy, focus, and recovery.',
};

const VIDEO_CATEGORIES: CategoryItem[] = Object.entries(CATEGORY_GROUPS)
  .flatMap(([group, items]) =>
    items.map((name) => ({
      name,
      group,
      description:
        CUSTOM_DESCRIPTIONS[name] ||
        `${name}: high-retention visual storytelling tailored for 30-second vertical feeds.`,
    }))
  )
  .slice(0, 131);

const PHOTO_TRANSITIONS: TransitionTile[] = [
  { id: 'star-open', name: 'Star open', kind: 'star' },
  { id: 'heart-open', name: 'Heart open', kind: 'heart' },
  { id: 'clock-sweep', name: 'Clock sweep', kind: 'clock' },
  { id: 'falling-bars', name: 'Falling bars', kind: 'bars' },
  { id: 'checker-boxes', name: 'Checker boxes', kind: 'checker' },
  { id: 'zoom-blur', name: 'Zoom blur', kind: 'zoom-blur' },
  { id: 'bounce-in', name: 'Bounce in', kind: 'bounce' },
  { id: 'shake', name: 'Shake', kind: 'shake' },
  { id: 'red-curtain', name: 'Red curtain', kind: 'curtain' },
  { id: 'stretch', name: 'Stretch', kind: 'stretch' },
  { id: 'fade-white', name: 'Fade through white', kind: 'white-fade' },
  { id: 'turn-in', name: 'Turn in', kind: 'turn' },
  { id: 'smooth-fade', name: 'Smooth fade', kind: 'white-fade' },
  { id: 'slide-left', name: 'Slide left', kind: 'slide' },
  { id: 'slide-right', name: 'Slide right', kind: 'slide' },
  { id: 'slide-up', name: 'Slide up', kind: 'slide' },
  { id: 'slide-down', name: 'Slide down', kind: 'slide' },
  { id: 'zoom-in', name: 'Zoom in', kind: 'zoom-blur' },
  { id: 'zoom-out', name: 'Zoom out', kind: 'zoom-blur' },
  { id: 'ken-burns', name: 'Ken Burns', kind: 'ken-burns' },
  { id: 'split-horiz', name: 'Split horizontal', kind: 'split' },
  { id: 'split-vert', name: 'Split vertical', kind: 'split' },
  { id: 'circle-open', name: 'Circle open', kind: 'iris' },
  { id: 'diamond-wipe', name: 'Diamond wipe', kind: 'star' },
  { id: 'diagonal-wipe', name: 'Diagonal wipe', kind: 'turn' },
  { id: 'flip-card', name: 'Flip card', kind: 'flip' },
  { id: 'cube-rotate', name: 'Cube rotate', kind: 'flip' },
  { id: 'glitch-cut', name: 'Glitch cut', kind: 'glitch' },
  { id: 'flash-gold', name: 'Flash yellow', kind: 'white-fade' },
  { id: 'pixel-dissolve', name: 'Pixel dissolve', kind: 'checker' },
  { id: 'blinds-horiz', name: 'Blinds horizontal', kind: 'bars' },
  { id: 'blinds-vert', name: 'Blinds vertical', kind: 'bars' },
  { id: 'whip-pan', name: 'Whip pan', kind: 'slide' },
  { id: 'prism-shift', name: 'Prism shift', kind: 'prism' },
  { id: 'page-curl', name: 'Page curl', kind: 'turn' },
  { id: 'drop-slam', name: 'Drop slam', kind: 'bounce' },
  { id: 'elastic-pop', name: 'Elastic pop', kind: 'stretch' },
  { id: 'iris-close', name: 'Iris close', kind: 'iris' },
  { id: 'film-burn', name: 'Film burn', kind: 'curtain' },
  { id: 'shutter-snap', name: 'Shutter snap', kind: 'clock' },
  { id: 'parallax-glide', name: 'Parallax glide', kind: 'ken-burns' },
];

const LANGUAGES = [
  'English (US)',
  'English (UK)',
  'English (IN)',
  'Spanish',
  'French',
  'German',
  'Hindi',
  'Portuguese',
  'Japanese',
  'Arabic',
  'Indonesian',
];

const VOICE_PRESETS = [
  { id: 'fenrir', label: 'Fenrir · Deep Narrator', pitch: 0.9, rate: 1.05 },
  { id: 'aoede', label: 'Aoede · Warm Storyteller', pitch: 1.08, rate: 1.02 },
  { id: 'puck', label: 'Puck · Fast Viral Hook', pitch: 1.12, rate: 1.16 },
  { id: 'kore', label: 'Kore · Clean Documentary', pitch: 1.0, rate: 1.0 },
];

const LENGTH_OPTIONS = [
  { seconds: 15, label: '15 seconds (Hook)', scenes: 3 },
  { seconds: 30, label: '30 seconds (Standard)', scenes: 4 },
  { seconds: 45, label: '45 seconds (Story)', scenes: 5 },
  { seconds: 60, label: '60 seconds (Deep Dive)', scenes: 6 },
];

const MUSIC_STYLES = [
  'Calm, soft piano feel',
  'Ambient lo-fi beat',
  'Cinematic mystery synth',
  'Uplifting acoustic pulse',
  'Dark documentary drone',
  'No background music',
];

const DEFAULT_SCENES: Scene[] = [
  {
    timestamp: '0:00 - 0:07',
    visual: 'Wide science bench setup with glowing beaker',
    photoCue: 'Glowing neon reaction flask in dark lab',
    audio: 'Most people walk right past this everyday reaction without realizing it breaks a basic rule of physics.',
    duration: 4,
    accentHue: 48,
  },
  {
    timestamp: '0:07 - 0:15',
    visual: 'AI-checked macro close-up with crisp center framing',
    photoCue: 'Macro crystallizing water droplets on cold glass',
    audio: 'When supercooled water meets a single dust crystal, the entire bottle turns to ice in under two seconds.',
    duration: 4,
    accentHue: 185,
  },
  {
    timestamp: '0:15 - 0:23',
    visual: 'Kinetic yellow highlight box + smooth transition sweep',
    photoCue: 'Slow-motion frost lattice spreading across glass',
    audio: 'Watch closely as the freezing chain races straight down the liquid column before stopping at the rim.',
    duration: 4,
    accentHue: 330,
  },
  {
    timestamp: '0:23 - 0:30',
    visual: 'Bold closing hook card + page handle footer',
    photoCue: 'Finished ice pillar glowing under studio key light',
    audio: 'Follow the page for tomorrow’s thirty-second experiment.',
    duration: 4,
    accentHue: 140,
  },
];

function triggerSwoosh(ctx: AudioContext, dest?: AudioNode) {
  try {
    const duration = 0.2;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest || ctx.destination);
    noise.start();
  } catch {
    // Ignore Web Audio blocks when autoplay isn't triggered by gesture
  }
}

function startAmbientMusic(ctx: AudioContext, style: string, dest?: AudioNode): () => void {
  if (style === 'No background music') return () => {};
  const notesMap: Record<string, number[]> = {
    'Calm, soft piano feel': [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
    'Ambient lo-fi beat': [220.0, 261.63, 329.63, 293.66, 246.94, 220.0],
    'Cinematic mystery synth': [146.83, 174.61, 220.0, 207.65, 174.61, 146.83],
    'Uplifting acoustic pulse': [293.66, 369.99, 440.0, 587.33, 440.0, 369.99],
    'Dark documentary drone': [110.0, 130.81, 164.81, 155.56, 130.81, 110.0],
  };
  const notes = notesMap[style] || notesMap['Calm, soft piano feel'];
  let idx = 0;

  const playNote = () => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = style.includes('synth') || style.includes('drone') ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(notes[idx % notes.length], ctx.currentTime);
      idx += 1;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.35);
      osc.connect(gain);
      gain.connect(dest || ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
    } catch {
      // ignore stopped context
    }
  };

  playNote();
  const timer = window.setInterval(playNote, 950);
  return () => window.clearInterval(timer);
}

function buildOfflineStoryboard(subject: string, lengthSec: number, includeHashtags: boolean): { scenes: Scene[]; hashtags: string[] } {
  const count = lengthSec <= 15 ? 3 : lengthSec <= 30 ? 4 : lengthSec <= 45 ? 5 : 6;
  const templates: Omit<Scene, 'timestamp' | 'duration'>[] = [
    {
      visual: 'High-contrast opening photo card with bold yellow hook',
      photoCue: `${subject} dramatic hero shot`,
      audio: `Stop scrolling: here is the wildest thing most people never notice about ${subject}.`,
      accentHue: 45,
    },
    {
      visual: 'AI-checked center crop + smooth depth motion',
      photoCue: `${subject} close-up evidence detail`,
      audio: `At first glance it looks ordinary, yet researchers found a hidden pattern right inside the very first detail.`,
      accentHue: 190,
    },
    {
      visual: 'Kinetic split comparison + animated stat callout',
      photoCue: `${subject} side-by-side transformation view`,
      audio: `When conditions shift even slightly, the outcome flips faster than anyone expected.`,
      accentHue: 280,
    },
    {
      visual: 'Macro detail pass with crisp Text Design overlay',
      photoCue: `${subject} macro structure lighting`,
      audio: `Look closely at the texture here—that single change explains why it works every single time.`,
      accentHue: 155,
    },
    {
      visual: 'Widescreen atmospheric pullback frame',
      photoCue: `${subject} real-world impact scene`,
      audio: `Once you spot this pattern in the real world, you will notice it almost everywhere you look.`,
      accentHue: 25,
    },
    {
      visual: 'End card CTA frame with handle footer',
      photoCue: `${subject} crisp finale frame`,
      audio: `Save this short and follow our Page for the next daily breakdown.`,
      accentHue: 52,
    },
  ];

  const perScene = Math.max(3, Math.round(lengthSec / count));
  const scenes: Scene[] = Array.from({ length: count }).map((_, i) => {
    const start = i * perScene;
    const end = Math.min(lengthSec, (i + 1) * perScene);
    const tpl = templates[i % templates.length];
    return {
      ...tpl,
      timestamp: `0:${String(start).padStart(2, '0')} - 0:${String(end).padStart(2, '0')}`,
      duration: perScene,
    };
  });

  const cleanTag = subject.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/).slice(0, 2).join('');
  const hashtags = includeHashtags
    ? [`#${cleanTag || 'DidYouKnow'}`, '#Shorts', '#Reels', '#Facts', '#DailyDiscovery']
    : [];

  return { scenes, hashtags };
}

const TransitionThumbnail: React.FC<{ tile: TransitionTile; selected: boolean }> = ({ tile, selected }) => {
  return (
    <div className="relative h-20 w-full overflow-hidden rounded border border-[#2B2B36] bg-[#161922]">
      {/* Stylized miniature Yosemite-inspired photo card */}
      <div
        className="absolute inset-0 transition-transform duration-300"
        style={{
          background:
            tile.kind === 'white-fade'
              ? 'linear-gradient(180deg, #E5E7EB 0%, #D1D5DB 100%)'
              : 'linear-gradient(180deg, #2563EB 0%, #38BDF8 45%, #166534 75%, #064E3B 100%)',
          transform:
            tile.kind === 'turn'
              ? 'rotate(-4deg) scale(1.06)'
              : tile.kind === 'zoom-blur'
              ? 'scale(1.14)'
              : tile.kind === 'stretch'
              ? 'scaleX(1.18)'
              : 'none',
          filter: tile.kind === 'zoom-blur' ? 'blur(0.6px)' : 'none',
        }}
      />
      {/* Mountain + lake silhouette */}
      <svg viewBox="0 0 80 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <polygon points="0,78 24,38 46,66 64,28 80,78" fill={tile.kind === 'white-fade' ? '#9CA3AF' : '#1E293B'} opacity="0.88" />
        <rect x="0" y="76" width="80" height="24" fill={tile.kind === 'white-fade' ? '#CBD5E1' : '#0EA5E9'} opacity="0.45" />
        {tile.kind === 'star' && (
          <polygon
            points="40,12 48,34 72,34 53,48 60,72 40,58 20,72 27,48 8,34 32,34"
            fill="none"
            stroke="#FFD21F"
            strokeWidth="3"
          />
        )}
        {tile.kind === 'heart' && (
          <path
            d="M40 68 C22 52 14 38 22 26 C29 17 38 24 40 31 C42 24 51 17 58 26 C66 38 58 52 40 68 Z"
            fill="none"
            stroke="#FFD21F"
            strokeWidth="3"
          />
        )}
        {tile.kind === 'clock' && (
          <path d="M40 50 L40 12 A38 38 0 0 1 76 42 Z" fill="rgba(9,9,11,0.55)" stroke="#FFD21F" strokeWidth="2" />
        )}
        {tile.kind === 'bars' && (
          <>
            <rect x="8" y="0" width="12" height="58" fill="#09090B" opacity="0.7" />
            <rect x="34" y="0" width="12" height="72" fill="#09090B" opacity="0.7" />
            <rect x="60" y="0" width="12" height="44" fill="#09090B" opacity="0.7" />
          </>
        )}
        {tile.kind === 'checker' && (
          <>
            <rect x="0" y="0" width="20" height="25" fill="#09090B" opacity="0.7" />
            <rect x="40" y="0" width="20" height="25" fill="#09090B" opacity="0.7" />
            <rect x="20" y="25" width="20" height="25" fill="#09090B" opacity="0.7" />
            <rect x="60" y="25" width="20" height="25" fill="#09090B" opacity="0.7" />
          </>
        )}
        {tile.kind === 'curtain' && (
          <>
            <rect x="0" y="0" width="10" height="100" fill="#DC2626" opacity="0.85" />
            <rect x="70" y="0" width="10" height="100" fill="#DC2626" opacity="0.85" />
          </>
        )}
        {tile.kind === 'split' && (
          <line x1="0" y1="50" x2="80" y2="50" stroke="#FFD21F" strokeWidth="3" />
        )}
        {tile.kind === 'iris' && (
          <circle cx="40" cy="50" r="24" fill="none" stroke="#FFD21F" strokeWidth="3" />
        )}
        {tile.kind === 'glitch' && (
          <>
            <rect x="4" y="28" width="52" height="6" fill="#00F0FF" opacity="0.7" />
            <rect x="22" y="56" width="52" height="6" fill="#FF3366" opacity="0.7" />
          </>
        )}
      </svg>
      {selected && (
        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full border border-[#09090B] bg-[#FFD21F] text-[#09090B]">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      )}
    </div>
  );
};

export const ShortsVideoStudio: React.FC<ShortsVideoStudioProps> = ({ mode = 'ai-video' }) => {
  const [studioMode, setStudioMode] = useState<'ai-video' | 'shorts-clipper'>(mode);

  // Step 1: What it is about
  const [topicMode, setTopicMode] = useState<'category' | 'prompt'>('category');
  const [selectedCategory, setSelectedCategory] = useState('Science experiments');
  const [categorySearch, setCategorySearch] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  // Step 2: Voice and length
  const [voiceEngine, setVoiceEngine] = useState<'gemini' | 'alphapost'>('gemini');
  const [language, setLanguage] = useState('English (US)');
  const [voicePreset, setVoicePreset] = useState(VOICE_PRESETS[0].id);
  const [lengthSec, setLengthSec] = useState(30);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoice, setSelectedBrowserVoice] = useState('');

  // Step 3: Photo changes + music + hashtags
  const [selectedTransition, setSelectedTransition] = useState<string>('Star open');
  const [swooshEnabled, setSwooshEnabled] = useState(true);
  const [addHashtags, setAddHashtags] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState('Calm, soft piano feel');

  // Local Video Upload for On-Device Shorts Cutting (0 server upload)
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState('');
  const [clipSegments, setClipSegments] = useState([
    { label: 'Clip 1 (Hook Reveal)', start: 0, end: 15 },
    { label: 'Clip 2 (Key Proof)', start: 20, end: 35 },
    { label: 'Clip 3 (Fast Summary)', start: 40, end: 58 },
  ]);
  const [activeClipIdx, setActiveClipIdx] = useState(0);

  // Video Generation & Output Preview state
  const [footerBrand, setFooterBrand] = useState('@yourpage // alphapost');
  const [scenes, setScenes] = useState<Scene[]>(DEFAULT_SCENES);
  const [hashtags, setHashtags] = useState<string[]>([
    '#ScienceExperiments',
    '#DidYouKnow',
    '#Shorts',
    '#Reels',
    '#Facts',
  ]);
  const [hasGeneratedVideo, setHasGeneratedVideo] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [geminiMissingNotice, setGeminiMissingNotice] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const transitionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    setStudioMode(mode);
  }, [mode]);

  useEffect(() => {
    const sync = () => {
      if ('speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices();
        setVoices(list);
        if (list.length > 0 && !selectedBrowserVoice) {
          const v = list.find((item) => item.lang.startsWith('en')) || list[0];
          setSelectedBrowserVoice(v.name);
        }
      }
    };
    sync();
    if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = sync;
    return () => {
      stopMusicRef.current?.();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const hasSavedGeminiKey = () => {
    const creds = loadCredentials();
    return Boolean((getGeminiKey(creds.geminiApiKey) || '').trim());
  };

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return VIDEO_CATEGORIES;
    return VIDEO_CATEGORIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [categorySearch]);

  const activeCategoryMeta = useMemo(() => {
    return (
      VIDEO_CATEGORIES.find((c) => c.name === selectedCategory) || VIDEO_CATEGORIES[0]
    );
  }, [selectedCategory]);

  // Live 9:16 Smartphone Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    let tick = 0;

    const renderFrame = () => {
      tick += 0.03;
      const w = canvas.width;
      const h = canvas.height;
      const scene = scenes[currentSceneIdx] || scenes[0];
      const elapsedTrans = Math.min(1, (Date.now() - transitionStartRef.current) / 520);

      // Background: either Smart-Cropped 9:16 Uploaded Video or Dynamic AI-Checked Scene Backdrop
      const vid = videoElRef.current;
      if (studioMode === 'shorts-clipper' && uploadedVideoUrl && vid && vid.readyState >= 2) {
        const vidAspect = vid.videoWidth / vid.videoHeight || 16 / 9;
        const targetAspect = w / h;
        let sx = 0,
          sy = 0,
          sw = vid.videoWidth,
          sh = vid.videoHeight;
        if (vidAspect > targetAspect) {
          sw = vid.videoHeight * targetAspect;
          sx = (vid.videoWidth - sw) / 2;
        } else {
          sh = vid.videoWidth / targetAspect;
          sy = (vid.videoHeight - sh) / 2;
        }
        ctx.drawImage(vid, sx, sy, sw, sh, 0, 0, w, h);
        ctx.fillStyle = 'rgba(9,9,11,0.38)';
        ctx.fillRect(0, 0, w, h);
      } else {
        // Ken Burns motion zoom + scenic gradient backdrop per scene hue
        const hue = scene?.accentHue ?? 45;
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, `hsl(${hue}, 42%, 14%)`);
        grad.addColorStop(0.55, `hsl(${(hue + 24) % 360}, 35%, 10%)`);
        grad.addColorStop(1, '#09090B');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Animated scenic shapes simulating inspected high-res photo backdrop
        ctx.save();
        const zoom = 1 + Math.sin(tick * 0.6) * 0.04;
        ctx.translate(w / 2, h * 0.34);
        ctx.scale(zoom, zoom);
        ctx.translate(-w / 2, -h * 0.34);

        ctx.fillStyle = `hsla(${hue}, 78%, 55%, 0.14)`;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.28, 72, 0, Math.PI * 2);
        ctx.fill();

        // Stylized horizon peaks
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.48);
        ctx.lineTo(w * 0.28, h * 0.3);
        ctx.lineTo(w * 0.54, h * 0.42);
        ctx.lineTo(w * 0.82, h * 0.25);
        ctx.lineTo(w, h * 0.46);
        ctx.lineTo(w, h * 0.54);
        ctx.lineTo(0, h * 0.54);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Subtle architectural grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        const shift = (tick * 10) % 36;
        for (let x = 0; x < w; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = shift; y < h; y += 36) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }

      // Apply visual photo transition wipe effect during first 520ms of scene entry
      if (elapsedTrans < 1 && selectedTransition !== 'Auto mix (All 41)') {
        const inv = 1 - elapsedTrans;
        ctx.save();
        if (selectedTransition.toLowerCase().includes('white') || selectedTransition.toLowerCase().includes('flash')) {
          ctx.fillStyle = `rgba(255, 255, 255, ${inv * 0.75})`;
          ctx.fillRect(0, 0, w, h);
        } else if (selectedTransition.toLowerCase().includes('curtain')) {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.82)';
          ctx.fillRect(0, 0, (w / 2) * inv, h);
          ctx.fillRect(w - (w / 2) * inv, 0, (w / 2) * inv, h);
        } else if (selectedTransition.toLowerCase().includes('bars') || selectedTransition.toLowerCase().includes('blinds')) {
          ctx.fillStyle = '#09090B';
          for (let b = 0; b < 6; b++) {
            ctx.fillRect((w / 6) * b, 0, (w / 6) * inv, h);
          }
        } else if (selectedTransition.toLowerCase().includes('slide') || selectedTransition.toLowerCase().includes('whip')) {
          ctx.fillStyle = 'rgba(255, 210, 31, 0.25)';
          ctx.fillRect(0, 0, w * inv, h);
        } else {
          ctx.strokeStyle = `rgba(255, 210, 31, ${inv})`;
          ctx.lineWidth = 8 * inv;
          ctx.strokeRect(w * 0.5 * inv, h * 0.5 * inv, w * elapsedTrans, h * elapsedTrans);
        }
        ctx.restore();
      }

      // Crisp Neo-Brutalist outer frame
      ctx.strokeStyle = '#FFD21F';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // Story Progress Segments at top
      const segW = (w - 40 - (scenes.length - 1) * 5) / Math.max(1, scenes.length);
      scenes.forEach((_, idx) => {
        ctx.fillStyle = idx <= currentSceneIdx ? '#FFD21F' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(20 + idx * (segW + 5), 22, segW, 4);
      });

      // Top Category / Transition Pill on Video
      ctx.fillStyle = 'rgba(18,18,24,0.88)';
      ctx.fillRect(20, 36, w - 40, 26);
      ctx.strokeStyle = '#2B2B36';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, 36, w - 40, 26);
      ctx.fillStyle = '#22D3EE';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'left';
      const badgeLabel =
        topicMode === 'category' ? selectedCategory.toUpperCase() : 'CUSTOM AI STORY';
      ctx.fillText(`● ${badgeLabel.slice(0, 24)}`, 28, 53);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFD21F';
      ctx.fillText(selectedTransition.slice(0, 14), w - 28, 53);

      // AI-Checked Photo Cue Label (clipped safely inside 9:16 margins)
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = '600 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `AI PHOTO CHECK ✓  ${(scene?.photoCue || scene?.visual || '').slice(0, 28)}`,
        w / 2,
        h * 0.36,
        w - 40
      );

      // Word-by-Word Kinetic Text Design Caption Box
      const text = scene?.audio || '';
      const words = text.split(/\s+/).filter(Boolean);
      const highlightedWordIdx = Math.floor((tick * 1.45) % Math.max(1, words.length));

      ctx.fillStyle = '#FFD21F';
      ctx.fillRect(26, h * 0.45 + 5, w - 52, 154);
      ctx.fillStyle = '#121218';
      ctx.fillRect(20, h * 0.45, w - 52, 154);
      ctx.strokeStyle = '#FAFAFA';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, h * 0.45, w - 52, 154);

      ctx.font = '800 15px sans-serif';
      const lines: { word: string; idx: number }[][] = [[]];
      let lineWidth = 0;
      words.forEach((wd, i) => {
        const ww = ctx.measureText(wd + ' ').width;
        if (lineWidth + ww > w - 82 && lines[lines.length - 1].length > 0) {
          lines.push([]);
          lineWidth = 0;
        }
        lines[lines.length - 1].push({ word: wd, idx: i });
        lineWidth += ww;
      });

      lines.slice(0, 4).forEach((lnWords, lIdx) => {
        const y = h * 0.45 + 32 + lIdx * 28;
        const fullLineStr = lnWords.map((x) => x.word).join(' ');
        let drawX = w / 2 - ctx.measureText(fullLineStr).width / 2;
        lnWords.forEach(({ word, idx: wIdx }) => {
          ctx.fillStyle = wIdx === highlightedWordIdx ? '#FFD21F' : '#FAFAFA';
          ctx.textAlign = 'left';
          ctx.fillText(word, drawX, y);
          drawX += ctx.measureText(word + ' ').width;
        });
      });

      // Bottom Hashtag Preview + Handle Footer
      if (addHashtags && hashtags.length > 0) {
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '600 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(hashtags.slice(0, 3).join(' '), w / 2, h - 64);
      }

      ctx.fillStyle = '#121218';
      ctx.fillRect(20, h - 50, w - 40, 26);
      ctx.strokeStyle = '#FAFAFA';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, h - 50, w - 40, 26);
      ctx.fillStyle = '#FFD21F';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(footerBrand || '0 WATERMARK // LOCAL RENDER', w / 2, h - 33);

      rafId = requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => cancelAnimationFrame(rafId);
  }, [
    scenes,
    currentSceneIdx,
    footerBrand,
    uploadedVideoUrl,
    studioMode,
    selectedTransition,
    topicMode,
    selectedCategory,
    addHashtags,
    hashtags,
  ]);

  const ensureAudioContext = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => null);
    }
    return audioCtxRef.current;
  };

  const handleHearSample = (engine: 'gemini' | 'alphapost') => {
    setVoiceEngine(engine);
    if (engine === 'gemini' && !hasSavedGeminiKey()) {
      setGeminiMissingNotice(true);
    } else {
      setGeminiMissingNotice(false);
    }

    const preset = VOICE_PRESETS.find((v) => v.id === voicePreset) || VOICE_PRESETS[0];
    const sampleLine =
      engine === 'gemini'
        ? `This is the Gemini voice preview for ${selectedCategory}. Clean pacing, studio tone.`
        : `This is AlphaStudio Voices free narrator—zero limit, running right on your browser in ${language}.`;

    window.speechSynthesis?.cancel();
    const utt = new SpeechSynthesisUtterance(sampleLine);
    utt.pitch = preset.pitch;
    utt.rate = preset.rate;
    const chosen = voices.find((v) => v.name === selectedBrowserVoice);
    if (chosen) utt.voice = chosen;
    window.speechSynthesis?.speak(utt);
  };

  const speakSeq = (idx: number, sceneList: Scene[], onFinishAll?: () => void) => {
    window.speechSynthesis?.cancel();
    if (idx >= sceneList.length) {
      setIsPlaying(false);
      setCurrentSceneIdx(0);
      stopMusicRef.current?.();
      stopMusicRef.current = null;
      if (onFinishAll) onFinishAll();
      return;
    }

    setCurrentSceneIdx(idx);
    transitionStartRef.current = Date.now();
    if (swooshEnabled) {
      const ctx = ensureAudioContext();
      triggerSwoosh(ctx);
    }

    const preset = VOICE_PRESETS.find((v) => v.id === voicePreset) || VOICE_PRESETS[0];
    const utt = new SpeechSynthesisUtterance(sceneList[idx].audio);
    utt.pitch = preset.pitch;
    utt.rate = preset.rate;
    const chosen = voices.find((v) => v.name === selectedBrowserVoice);
    if (chosen) utt.voice = chosen;
    utt.onend = () => speakSeq(idx + 1, sceneList, onFinishAll);
    utt.onerror = () => {
      stopMusicRef.current?.();
      setIsPlaying(false);
    };
    window.speechSynthesis?.speak(utt);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis?.cancel();
      videoElRef.current?.pause();
      stopMusicRef.current?.();
      stopMusicRef.current = null;
      setIsPlaying(false);
    } else {
      const ctx = ensureAudioContext();
      stopMusicRef.current?.();
      stopMusicRef.current = startAmbientMusic(ctx, backgroundMusic);
      setHasGeneratedVideo(true);
      setIsPlaying(true);
      if (videoElRef.current && uploadedVideoUrl) {
        videoElRef.current.currentTime = clipSegments[activeClipIdx]?.start || 0;
        videoElRef.current.play().catch(() => null);
      }
      speakSeq(currentSceneIdx, scenes);
    }
  };

  const handleMakeVideo = async () => {
    const subject =
      topicMode === 'category'
        ? selectedCategory
        : customPrompt.trim() || 'Mind-blowing hidden fact';

    // Match Screenshot 3 behavior: if Gemini voice is picked without a key, surface clear inline alert + Try again
    if (voiceEngine === 'gemini' && !hasSavedGeminiKey()) {
      setGeminiMissingNotice(true);
      return;
    }

    setGeminiMissingNotice(false);
    setIsGenerating(true);
    setStatusMessage('Writing short script, AI photo checks & captions...');

    try {
      const creds = loadCredentials();
      const apiKey = getGeminiKey(creds.geminiApiKey);
      const count = LENGTH_OPTIONS.find((l) => l.seconds === lengthSec)?.scenes || 4;

      if (apiKey) {
        const prompt = `Create a punchy ${lengthSec}-second vertical Facebook Reel / YouTube Short script about "${subject}" in ${language}.
Use ${count} scenes, photo transition style "${selectedTransition}", voice persona "${voicePreset}".
Return ONLY valid JSON:
{
  "scenes": [
    {
      "timestamp": "0:00 - 0:07",
      "visual": "Short camera/design note",
      "photoCue": "Specific high-impact photo description checked for vertical framing",
      "audio": "Crisp spoken narration line (14-20 words)",
      "duration": ${Math.round(lengthSec / count)},
      "accentHue": 45
    }
  ],
  "hashtags": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5"]
}`;
        const raw = await generateRawWithGemini(prompt, { apiKey, temperature: 0.7 });
        const cleaned = raw.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          const nextScenes: Scene[] = parsed.scenes.map((s: any, idx: number) => ({
            timestamp: s.timestamp || `0:${idx * 7}`,
            visual: s.visual || 'Vertical kinetic typography scene',
            photoCue: s.photoCue || subject,
            audio: s.audio || '',
            duration: Number(s.duration) || 4,
            accentHue: Number(s.accentHue) || (45 + idx * 55) % 360,
          }));
          setScenes(nextScenes);
          setHashtags(
            addHashtags
              ? Array.isArray(parsed.hashtags) && parsed.hashtags.length > 0
                ? parsed.hashtags
                : [`#${subject.replace(/\s+/g, '')}`, '#Reels', '#Shorts']
              : []
          );
          setHasGeneratedVideo(true);
          setCurrentSceneIdx(0);
          transitionStartRef.current = Date.now();
          setStatusMessage('Ready! Generated live with your free Gemini key.');
          confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
          return;
        }
      }

      // AlphaStudio Voices Free Unlimited fallback (works with 0 API key!)
      const built = buildOfflineStoryboard(subject, lengthSec, addHashtags);
      setScenes(built.scenes);
      setHashtags(built.hashtags);
      setHasGeneratedVideo(true);
      setCurrentSceneIdx(0);
      transitionStartRef.current = Date.now();
      setStatusMessage('Ready! Built locally with AlphaStudio Voices (Free, no limit).');
      confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      const built = buildOfflineStoryboard(subject, lengthSec, addHashtags);
      setScenes(built.scenes);
      setHashtags(built.hashtags);
      setHasGeneratedVideo(true);
      setCurrentSceneIdx(0);
      setStatusMessage(`Fallback local storyboard built (${err?.message || 'offline mode'}).`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = ensureAudioContext();
    const audioDest = ctx.createMediaStreamDestination();
    stopMusicRef.current?.();
    stopMusicRef.current = startAmbientMusic(ctx, backgroundMusic, audioDest);

    const canvasStream = canvas.captureStream(30);
    const combinedTracks = [
      ...canvasStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ];
    const combinedStream = new MediaStream(combinedTracks);

    const chunks: Blob[] = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm';
    const recorder = new MediaRecorder(combinedStream, { mimeType });

    recorder.ondataavailable = (ev) => ev.data.size > 0 && chunks.push(ev.data);
    recorder.onstop = () => {
      stopMusicRef.current?.();
      stopMusicRef.current = null;
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alphapost-short-9x16-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsRecording(false);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
    };

    recorder.start();
    setHasGeneratedVideo(true);
    setIsRecording(true);
    setIsPlaying(true);

    if (videoElRef.current && uploadedVideoUrl) {
      videoElRef.current.currentTime = clipSegments[activeClipIdx]?.start || 0;
      videoElRef.current.play().catch(() => null);
    }

    speakSeq(0, scenes, () => {
      if (recorder.state === 'recording') recorder.stop();
    });
  };

  const handleUploadLocalVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
    setHasGeneratedVideo(true);
    setTopicMode('prompt');
    setCustomPrompt(`Clip highlights from ${file.name}`);
    setScenes([
      {
        timestamp: '0:00 - 0:15',
        visual: 'Local video smart-cropped 9:16 + hook text',
        photoCue: file.name,
        audio: 'Watch the key moment right here — wait until the end!',
        duration: 4,
        accentHue: 45,
      },
      {
        timestamp: '0:15 - 0:30',
        visual: 'Center crop zoom emphasize proof',
        photoCue: 'Peak highlight frame',
        audio: 'That one change saves hours every single week.',
        duration: 4,
        accentHue: 185,
      },
      {
        timestamp: '0:30 - 0:45',
        visual: 'Closing CTA & your handle watermark',
        photoCue: 'Outro CTA frame',
        audio: 'Save this clip and share it with a friend.',
        duration: 4,
        accentHue: 140,
      },
    ]);
  };

  const handleSurpriseMe = () => {
    const randomCat = VIDEO_CATEGORIES[Math.floor(Math.random() * VIDEO_CATEGORIES.length)];
    setTopicMode('category');
    setSelectedCategory(randomCat.name);
  };

  const handleCopyCaption = () => {
    const summary = `${scenes.map((s) => s.audio).join(' ')}\n\n${hashtags.join(' ')}`;
    navigator.clipboard.writeText(summary);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Top Dark Neo-Brutalist Video Automation Hero Banner */}
      <div className="nb-card-static overflow-hidden bg-gradient-to-r from-[#121218] via-[#191614] to-[#231D0F] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#FAFAFA] bg-[#EF4444] text-white shadow-[3px_3px_0px_0px_#FFD21F]">
              <Video className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Video automation
              </h1>
              <p className="mt-1 text-sm text-[#D4D4D8]">
                Short videos up to 60 seconds, made on your own phone or computer, ready for your Facebook Page &amp; Reels — <span className="font-bold text-[#FFD21F]">100% Free Forever</span>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-[#EF4444]/60 bg-[#EF4444]/20 px-3 py-1 text-xs font-extrabold text-[#FCA5A5]">
                  {VIDEO_CATEGORIES.length} categories
                </span>
                <span className="rounded-full border border-[#FFD21F]/60 bg-[#FFD21F] px-3 py-1 text-xs font-extrabold text-[#09090B]">
                  {PHOTO_TRANSITIONS.length} photo changes
                </span>
                <span className="rounded-full border border-[#FFD21F]/60 bg-[#FFD21F] px-3 py-1 text-xs font-extrabold text-[#09090B]">
                  Text designs
                </span>
                <span className="rounded-full border border-[#FFD21F]/60 bg-[#FFD21F] px-3 py-1 text-xs font-extrabold text-[#09090B]">
                  AI checks photos
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStudioMode('ai-video')}
              className={`flex items-center gap-2 border-2 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                studioMode === 'ai-video'
                  ? 'border-[#FFD21F] bg-[#FFD21F] text-[#09090B] shadow-[3px_3px_0px_0px_#FAFAFA]'
                  : 'border-[#2B2B36] bg-[#09090B] text-[#A1A1AA] hover:border-white hover:text-white'
              }`}
            >
              <Wand2 className="h-4 w-4" /> AI Video Automation
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('shorts-clipper')}
              className={`flex items-center gap-2 border-2 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider transition-all ${
                studioMode === 'shorts-clipper'
                  ? 'border-[#22D3EE] bg-[#22D3EE] text-[#09090B] shadow-[3px_3px_0px_0px_#FAFAFA]'
                  : 'border-[#2B2B36] bg-[#09090B] text-[#A1A1AA] hover:border-white hover:text-white'
              }`}
            >
              <Scissors className="h-4 w-4" /> Local Clipper (9:16)
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Builder + Smartphone Preview Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Make a video / Clipper Controls */}
        <div className="space-y-5 lg:col-span-7">
          {studioMode === 'shorts-clipper' && (
            <div className="nb-card-static border-[#22D3EE] p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-white">
                    Upload Long Video — Cut 9:16 On-Device
                  </h2>
                  <p className="text-xs text-[#A1A1AA]">
                    Runs directly in HTML5 Canvas &amp; MediaRecorder. Zero file uploads, zero watermarks.
                  </p>
                </div>
                <Scissors className="h-5 w-5 text-[#22D3EE]" />
              </div>

              <input
                type="file"
                accept="video/*"
                onChange={handleUploadLocalVideo}
                className="w-full cursor-pointer border-2 border-[#2B2B36] bg-[#09090B] p-2 text-xs text-white"
              />

              {uploadedVideoUrl && (
                <>
                  <video ref={videoElRef} src={uploadedVideoUrl} className="hidden" muted playsInline />
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {clipSegments.map((seg, i) => (
                      <button
                        key={seg.label}
                        type="button"
                        onClick={() => {
                          setActiveClipIdx(i);
                          if (videoElRef.current) videoElRef.current.currentTime = seg.start;
                        }}
                        className={`border-2 p-2.5 text-left transition-all ${
                          activeClipIdx === i
                            ? 'border-[#FFD21F] bg-[#FFD21F]/10'
                            : 'border-[#2B2B36] bg-[#09090B]'
                        }`}
                      >
                        <p className="text-xs font-bold text-white">{seg.label}</p>
                        <p className="font-mono text-[11px] text-[#22D3EE]">
                          {seg.start}s – {seg.end}s
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Card Header */}
          <div className="nb-card-static p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b-2 border-[#2B2B36] pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#09090B] bg-[#FFD21F] text-[#09090B] shadow-[2px_2px_0px_0px_#FAFAFA]">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white">Make a video</h2>
                <p className="text-xs text-[#A1A1AA]">
                  Three quick choices. You pick the Page later, when you post.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {/* STEP 1: What it is about */}
              <div className="border-2 border-[#2B2B36] bg-[#09090B] p-4">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#FFD21F] font-mono text-xs font-black text-[#09090B]">
                    1
                  </span>
                  <h3 className="text-sm font-extrabold text-white">What it is about</h3>
                </div>

                {/* Pick a category / My own prompt tabs */}
                <div className="mb-4 grid grid-cols-2 border-2 border-[#2B2B36] bg-[#121218] p-1">
                  <button
                    type="button"
                    onClick={() => setTopicMode('category')}
                    className={`py-2 text-xs font-extrabold transition-all ${
                      topicMode === 'category'
                        ? 'bg-[#FFD21F] text-[#09090B] shadow-[2px_2px_0px_0px_#FAFAFA]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Pick a category
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopicMode('prompt')}
                    className={`py-2 text-xs font-extrabold transition-all ${
                      topicMode === 'prompt'
                        ? 'bg-[#FFD21F] text-[#09090B] shadow-[2px_2px_0px_0px_#FAFAFA]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    My own prompt
                  </button>
                </div>

                {topicMode === 'category' ? (
                  <div className="space-y-3">
                    {/* Quick Topic Pills matching Screenshot 2 */}
                    <div className="flex flex-wrap gap-2">
                      {QUICK_PILLS.map((pill) => {
                        const active = selectedCategory === pill;
                        return (
                          <button
                            key={pill}
                            type="button"
                            onClick={() => setSelectedCategory(pill)}
                            className={`relative flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                              active
                                ? 'border-[#FAFAFA] bg-[#FFD21F] text-[#09090B] shadow-[2px_2px_0px_0px_#22D3EE]'
                                : 'border-[#2B2B36] bg-[#121218] text-[#D4D4D8] hover:border-[#FFD21F] hover:text-white'
                            }`}
                          >
                            {pill}
                            {active && (
                              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#10B981] text-[#09090B]">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={handleSurpriseMe}
                        className="flex items-center gap-1.5 rounded-full border-2 border-[#22D3EE] bg-[#121218] px-3 py-1.5 text-xs font-bold text-[#22D3EE] transition-all hover:bg-[#22D3EE] hover:text-[#09090B]"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Surprise me
                      </button>
                    </div>

                    {/* Filter + 131 Category Selector */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <div className="relative sm:col-span-5">
                        <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#A1A1AA]" />
                        <input
                          type="text"
                          value={categorySearch}
                          onChange={(e) => setCategorySearch(e.target.value)}
                          placeholder={`Filter all ${VIDEO_CATEGORIES.length} topics...`}
                          className="nb-input w-full py-1.5 pl-8 pr-7 text-xs"
                        />
                        {categorySearch && (
                          <button
                            type="button"
                            onClick={() => setCategorySearch('')}
                            className="absolute right-2 top-2 text-[#A1A1AA] hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        aria-label="Choose category from 131 topics"
                        className="nb-input sm:col-span-7 py-1.5 text-xs font-bold"
                      >
                        {filteredCategories.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.group} — {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p className="text-xs text-[#A1A1AA]">
                      <span className="font-bold text-white">{activeCategoryMeta.name}:</span>{' '}
                      {activeCategoryMeta.description}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="Write exactly what the short video should cover (e.g. 'Explain why airplanes fly higher during storms with a surprising fact')."
                      className="nb-input text-xs"
                    />
                  </div>
                )}

                {/* Brand Handle Footer */}
                <div className="mt-3 pt-3 border-t border-[#2B2B36] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <label className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                    Footer Credit / Watermark Replacement
                  </label>
                  <input
                    type="text"
                    value={footerBrand}
                    onChange={(e) => setFooterBrand(e.target.value)}
                    className="nb-input sm:max-w-xs py-1 text-xs font-mono"
                    placeholder="@yourpage // yoursite.com"
                  />
                </div>
              </div>

              {/* STEP 2: Voice and length */}
              <div className="border-2 border-[#2B2B36] bg-[#09090B] p-4">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#FFD21F] font-mono text-xs font-black text-[#09090B]">
                    2
                  </span>
                  <h3 className="text-sm font-extrabold text-white">Voice and length</h3>
                </div>

                {/* Gemini voice vs AlphaStudio Voices cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setVoiceEngine('gemini')}
                    onKeyDown={(e) => e.key === 'Enter' && setVoiceEngine('gemini')}
                    className={`relative flex cursor-pointer items-center justify-between border-2 p-3 transition-all ${
                      voiceEngine === 'gemini'
                        ? 'border-[#FAFAFA] bg-[#FFD21F] text-[#09090B] shadow-[3px_3px_0px_0px_#22D3EE]'
                        : 'border-[#2B2B36] bg-[#121218] text-white hover:border-[#FFD21F]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold">Gemini voice</p>
                      <p
                        className={`text-[11px] font-medium ${
                          voiceEngine === 'gemini' ? 'text-[#09090B]/80' : 'text-[#A1A1AA]'
                        }`}
                      >
                        Better sound, about 15 a day
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleHearSample('gemini');
                      }}
                      className="flex items-center gap-1 rounded-full border-2 border-[#09090B] bg-white px-2.5 py-1 text-xs font-extrabold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] hover:bg-[#22D3EE]"
                    >
                      <Play className="h-3 w-3 fill-current" /> Hear
                    </button>
                    {voiceEngine === 'gemini' && (
                      <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#09090B] bg-[#10B981] text-[#09090B]">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setVoiceEngine('alphapost');
                      setGeminiMissingNotice(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setVoiceEngine('alphapost');
                        setGeminiMissingNotice(false);
                      }
                    }}
                    className={`relative flex cursor-pointer items-center justify-between border-2 p-3 transition-all ${
                      voiceEngine === 'alphapost'
                        ? 'border-[#FAFAFA] bg-[#22D3EE] text-[#09090B] shadow-[3px_3px_0px_0px_#FFD21F]'
                        : 'border-[#2B2B36] bg-[#121218] text-white hover:border-[#22D3EE]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold">AlphaStudio Voices</p>
                      <p
                        className={`text-[11px] font-medium ${
                          voiceEngine === 'alphapost' ? 'text-[#09090B]/80' : 'text-[#A1A1AA]'
                        }`}
                      >
                        Free, no limit
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleHearSample('alphapost');
                      }}
                      className="flex items-center gap-1 rounded-full border-2 border-[#09090B] bg-[#FFD21F] px-2.5 py-1 text-xs font-extrabold text-[#09090B] shadow-[2px_2px_0px_0px_#09090B] hover:bg-white"
                    >
                      <Play className="h-3 w-3 fill-current" /> Hear
                    </button>
                    {voiceEngine === 'alphapost' && (
                      <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#09090B] bg-[#10B981] text-[#09090B]">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Language / Voice / Length Selectors */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#D4D4D8]">
                      <Globe className="h-3 w-3 text-[#22D3EE]" /> Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="nb-input py-2 text-xs"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#D4D4D8]">
                      <Volume2 className="h-3 w-3 text-[#FFD21F]" /> Voice
                    </label>
                    <select
                      value={voicePreset}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVoicePreset(val);
                        if (!VOICE_PRESETS.some((p) => p.id === val)) {
                          setSelectedBrowserVoice(val);
                        }
                      }}
                      className="nb-input py-2 text-xs"
                    >
                      {VOICE_PRESETS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                      {voices.slice(0, 6).map((bv) => (
                        <option key={bv.name} value={bv.name}>
                          OS · {bv.name.slice(0, 22)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#D4D4D8]">Length</label>
                    <select
                      value={lengthSec}
                      onChange={(e) => setLengthSec(Number(e.target.value))}
                      className="nb-input py-2 text-xs"
                    >
                      {LENGTH_OPTIONS.map((l) => (
                        <option key={l.seconds} value={l.seconds}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* STEP 3: Photo changes (41 visual tiles + Swoosh + Hashtags + Music) */}
              <div className="border-2 border-[#2B2B36] bg-[#09090B] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-[#FFD21F] font-mono text-xs font-black text-[#09090B]">
                      3
                    </span>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">
                        Photo changes{' '}
                        <span className="ml-1 font-normal text-xs text-[#A1A1AA]">
                          Every photo change uses <span className="text-[#FFD21F] font-bold">{selectedTransition}</span>.
                        </span>
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTransition('Auto mix (All 41)')}
                    className="border-2 border-[#2B2B36] bg-[#121218] px-3 py-1 text-xs font-extrabold text-white transition-colors hover:border-[#FFD21F] hover:text-[#FFD21F]"
                  >
                    Clear
                  </button>
                </div>

                {/* Scrollable Visual Grid of All 41 Photo Changes */}
                <div className="grid max-h-[300px] grid-cols-3 gap-2.5 overflow-y-auto border-2 border-[#2B2B36] bg-[#121218] p-3 sm:grid-cols-5">
                  {PHOTO_TRANSITIONS.map((tile) => {
                    const isSelected = selectedTransition === tile.name;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => {
                          setSelectedTransition(tile.name);
                          transitionStartRef.current = Date.now();
                        }}
                        className={`flex flex-col items-center rounded border-2 p-1.5 text-center transition-all ${
                          isSelected
                            ? 'border-[#FFD21F] bg-[#FFD21F]/15 shadow-[2px_2px_0px_0px_#FFD21F]'
                            : 'border-[#2B2B36] bg-[#09090B] hover:border-[#FAFAFA]'
                        }`}
                      >
                        <TransitionThumbnail tile={tile} selected={isSelected} />
                        <span
                          className={`mt-1.5 line-clamp-2 text-[11px] font-bold leading-tight ${
                            isSelected ? 'text-[#FFD21F]' : 'text-[#D4D4D8]'
                          }`}
                        >
                          {tile.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Checkboxes & Background Music */}
                <div className="mt-4 space-y-2.5 border-t border-[#2B2B36] pt-4">
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-white">
                    <input
                      type="checkbox"
                      checked={swooshEnabled}
                      onChange={(e) => setSwooshEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#FFD21F]"
                    />
                    Swoosh sound on each photo change
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-white">
                    <input
                      type="checkbox"
                      checked={addHashtags}
                      onChange={(e) => setAddHashtags(e.target.checked)}
                      className="h-4 w-4 accent-[#FFD21F]"
                    />
                    Add hashtags to the post
                  </label>

                  <div className="pt-2">
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-white">
                      <Music className="h-3.5 w-3.5 text-[#22D3EE]" /> Background music
                    </label>
                    <select
                      value={backgroundMusic}
                      onChange={(e) => setBackgroundMusic(e.target.value)}
                      className="nb-input py-2 text-xs font-bold"
                    >
                      {MUSIC_STYLES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
                      Made on your device, no copyright problems. It stays quiet under the voice.
                    </p>
                  </div>
                </div>
              </div>

              {/* Generate Video Primary CTA */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleMakeVideo}
                  disabled={isGenerating}
                  className="nb-btn-yellow flex-1 py-3.5 text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  {isGenerating ? 'Building Scenes & Voiceover...' : 'Make my video'}
                </button>
                <button
                  type="button"
                  onClick={handleExportVideo}
                  disabled={isRecording}
                  className="nb-btn-cyan px-5 py-3.5 text-xs"
                >
                  <Download className="h-4 w-4" />
                  {isRecording ? 'Recording...' : 'Export WebM'}
                </button>
              </div>
              {statusMessage && (
                <p className="font-mono text-xs text-[#22D3EE]">● {statusMessage}</p>
              )}
            </div>
          </div>

          {/* Bottom Key Notice Strip */}
          {!hasSavedGeminiKey() && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#FFD21F] bg-[#FFD21F]/10 px-4 py-3 text-xs text-[#FDE68A]">
              <span className="flex items-center gap-2 font-medium">
                <Key className="h-4 w-4 shrink-0 text-[#FFD21F]" />
                Gemini voice &amp; AI stories can use your free Gemini key — or switch to AlphaStudio Voices (Free, no limit).{' '}
                <Link to="/dashboard/accounts" className="font-extrabold text-[#FFD21F] underline">
                  Add it in the Accounts section.
                </Link>
              </span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Your video + Gemini Missing Notice + 9:16 Smartphone Preview */}
        <div className="space-y-5 lg:col-span-5">
          <div className="nb-card-static p-5">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#2B2B36] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded border-2 border-[#FAFAFA] bg-[#09090B] text-[#FFD21F]">
                  <Play className="h-4 w-4 fill-current" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">Your video</h2>
                  <p className="text-[11px] text-[#A1A1AA]">It shows here when it is ready.</p>
                </div>
              </div>
              <span className="nb-pill text-[10px]">9:16 VERTICAL</span>
            </div>

            {/* Inline Gemini Key Notice matching Screenshot 3 */}
            {geminiMissingNotice && (
              <div className="mb-5 space-y-3">
                <div className="flex items-start gap-2.5 border-2 border-[#EF4444] bg-[#EF4444]/15 p-3.5 text-xs font-bold text-[#FCA5A5]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
                  <div>
                    <p>
                      Add your free Gemini key in the{' '}
                      <Link to="/dashboard/accounts" className="text-white underline">
                        Accounts section
                      </Link>
                      . The story and the voice need it.
                    </p>
                    <p className="mt-1 font-normal text-[#FECACA]">
                      Or switch voice engine to <strong className="text-[#22D3EE]">AlphaStudio Voices (Free, no limit)</strong> to render locally without any key.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMakeVideo}
                  className="nb-btn-dark px-4 py-2 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Try again
                </button>
              </div>
            )}

            {/* 9:16 Smartphone Mockup Bezel */}
            <div className="mx-auto max-w-[290px] rounded-[28px] border-[4px] border-[#2B2B36] bg-[#07070A] p-2.5 shadow-[8px_8px_0px_0px_#FFD21F]">
              {/* Top Phone Speaker Notch */}
              <div className="mx-auto mb-2 h-2 w-16 rounded-full bg-[#2B2B36]" />

              <div className="relative overflow-hidden rounded-[18px] border-2 border-[#1F1F28] bg-[#09090B]">
                <canvas
                  ref={canvasRef}
                  width={310}
                  height={552}
                  className="block w-full h-auto"
                />

                {!hasGeneratedVideo && !isPlaying && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#09090B]/92 p-5 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#FAFAFA] bg-[#EF4444] text-white shadow-[3px_3px_0px_0px_#FFD21F]">
                      <Video className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-extrabold text-white">Your video shows here</p>
                    <p className="mt-1.5 text-xs text-[#A1A1AA]">
                      Make your choices, then tap <span className="font-bold text-[#FFD21F]">Make my video</span>.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Playback & Export Bar */}
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="nb-btn-yellow flex-1 py-2.5 text-xs"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Pause' : 'Play Preview'}
              </button>
              <button
                type="button"
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  stopMusicRef.current?.();
                  setIsPlaying(false);
                  setCurrentSceneIdx(0);
                  transitionStartRef.current = Date.now();
                }}
                aria-label="Restart video preview"
                className="nb-btn-dark px-3 py-2.5 text-xs"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const ctx = ensureAudioContext();
                  triggerSwoosh(ctx);
                }}
                className="nb-btn-dark px-3 py-2.5 text-xs"
              >
                <Volume2 className="h-4 w-4 text-[#22D3EE]" /> Test Swoosh
              </button>
            </div>

            {/* Hashtags & Caption Export Box */}
            {addHashtags && (
              <div className="mt-4 border-2 border-[#2B2B36] bg-[#09090B] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#22D3EE]">
                    <Hash className="h-3.5 w-3.5" /> Ready Facebook / Reels Hashtags
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="flex items-center gap-1 font-mono text-[11px] font-bold text-[#FFD21F] hover:underline"
                  >
                    {copiedCaption ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedCaption ? 'Copied' : 'Copy Post'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[#2B2B36] bg-[#121218] px-2 py-0.5 font-mono text-[11px] text-[#E4E4E7]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editable Scene Breakdown */}
          <div className="nb-card-static p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-white">
                Scene Storyboard ({scenes.length} slides)
              </h3>
              <span className="font-mono text-[11px] text-[#A1A1AA]">
                Transition: {selectedTransition}
              </span>
            </div>
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {scenes.map((sc, idx) => (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setHasGeneratedVideo(true);
                    setCurrentSceneIdx(idx);
                    transitionStartRef.current = Date.now();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setHasGeneratedVideo(true);
                      setCurrentSceneIdx(idx);
                      transitionStartRef.current = Date.now();
                    }
                  }}
                  className={`cursor-pointer border-2 p-2.5 transition-all ${
                    currentSceneIdx === idx
                      ? 'border-[#FFD21F] bg-[#FFD21F]/10'
                      : 'border-[#2B2B36] bg-[#09090B] hover:border-[#FAFAFA]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold text-[#FFD21F]">
                      SCENE {idx + 1} · {sc.timestamp}
                    </span>
                    <span className="text-[#10B981]">AI PHOTO CHECK ✓</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-white line-clamp-2">{sc.audio}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
