import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, AlertTriangle, RadioTower, Lightbulb, Trophy, Compass, Users, ChevronDown, GraduationCap, RefreshCw, Share2, Shield, Target, TrendingUp, FlaskConical, Network, Layers, LayoutGrid, Eye, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ArtifactClosing } from './ArtifactClosing';
import {
  PROFILES,
  PHASE1_WHY,
  type Profile,
  type ProfileId,
  type Evidence,
  type Offering,
} from './readinessData';

const ACCENT = '#2B4C7E';
const DARK = '#1E3A5F';
const PALE_BORDER = '#C7D3E8';

/* Icon per profile, reinforcing the cluster visually */
const PROFILE_ICON: Record<ProfileId, LucideIcon> = {
  'sitting-duck': AlertTriangle,
  'disconnected-antenna': RadioTower,
  'island-of-creativity': Lightbulb,
  'systematic-innovator': Trophy,
};

/* The survey: two respondent-profile categories (context, not scored) and three scored pillars.
   Deliberately qualitative, not the literal question bank — the questions themselves are part of
   what a client pays OXYGY to run; the page explains why each category matters. */
interface InsightPoint { icon: LucideIcon; label: string }
type CategoryGroup = 'profile' | 'pillar';
interface SurveyCategory { id: string; group: CategoryGroup; color: string; title: string; icon: LucideIcon; description: string; why: string; insights: InsightPoint[] }

const SURVEY_CATEGORIES: SurveyCategory[] = [
  {
    id: 'demographics',
    group: 'profile',
    color: '#718096',
    title: 'Demographics',
    icon: Users,
    description: 'So every other score can be read in context, not as one flat number for the whole company.',
    why: "We tag every response by role, department, tenure and location — not to profile individuals, but to see whether readiness is a company-wide pattern or sits in specific pockets worth targeting first.",
    insights: [
      { icon: Users, label: 'Where confidence differs by level' },
      { icon: Network, label: 'Which functions are furthest ahead' },
      { icon: Compass, label: 'How tenure shapes trust in AI' },
    ],
  },
  {
    id: 'ai-literacy-perceptions',
    group: 'profile',
    color: '#5B6DC2',
    title: 'AI Literacy & Perceptions',
    icon: Lightbulb,
    description: "Adoption moves at the speed of people's skill and trust in AI, not the strategy on paper.",
    why: "Skill and sentiment rarely move together — skill without trust stalls quietly, trust without skill creates risk. These answers are self-reported, so they aren't scored: nobody is penalised for not using AI yet. Instead they show which one is actually missing, and where, which changes what the first move in Phase 2 should be.",
    insights: [
      { icon: FlaskConical, label: 'Real skill level, not assumed' },
      { icon: AlertTriangle, label: 'Hidden resistance, before it surfaces' },
      { icon: TrendingUp, label: 'Existing confidence worth building on' },
    ],
  },
  {
    id: 'organisational-motivation',
    group: 'pillar',
    color: '#2B4C7E',
    title: 'Organisational Motivation',
    icon: Compass,
    description: "A strategy nobody's heard of can't be acted on, however good it looks on paper.",
    why: 'A strategy only works once it has actually landed, with measurable goals, budget, clear rules on tools and data, and the data to run on. We look for the gap between what leadership believes it has communicated and what the organisation has understood, because that gap is where transformations quietly stall.',
    insights: [
      { icon: Compass, label: 'Whether the vision has actually landed' },
      { icon: Target, label: 'Whether AI goals are measurable' },
      { icon: Shield, label: 'Clear rules on AI tools and data' },
    ],
  },
  {
    id: 'management-practices',
    group: 'pillar',
    color: '#C4A934',
    title: 'Management Practices',
    icon: Shield,
    description: 'Good ideas still die in bureaucracy, even inside organisations with a clear strategy.',
    why: 'Strategy sets the direction; management practice decides whether anything survives contact with daily work. We look for whether ideas can actually move, and how fast, because that capacity for execution is what a transformation runs on.',
    insights: [
      { icon: Clock, label: 'How quickly new ideas get a decision' },
      { icon: Network, label: 'How openly information already flows' },
      { icon: FlaskConical, label: 'Room to experiment with AI' },
    ],
  },
  {
    id: 'resources-teamwork',
    group: 'pillar',
    color: '#2C9A94',
    title: 'Resources & Teamwork',
    icon: Network,
    description: 'Even the best strategy fails without the time, budget, skills and team needed to deliver it.',
    why: "Even the right strategy fails without the people, time and budget behind it. We look for whether teams can actually build with AI, not just have permission to try, because that's what sets the pace for Phase 2.",
    insights: [
      { icon: Network, label: 'Time, budget and skills, not just intent' },
      { icon: Users, label: 'Trust, and speaking up to management' },
      { icon: TrendingUp, label: 'Readiness to execute, not just plan' },
    ],
  },
];

/* hex -> rgba with alpha */
const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/* ---------- 2x2 AI Innovator matrix, used as the interactive profile selector ---------- */
function MatrixSelector({ selectedId, onSelect }: { selectedId: ProfileId | null; onSelect: (id: ProfileId) => void }) {
  const cells: ProfileId[] = ['disconnected-antenna', 'systematic-innovator', 'sitting-duck', 'island-of-creativity'];

  return (
    <div className="w-full select-none">
      <div className="flex gap-2">
        {/* Y axis */}
        <div className="flex flex-col items-center justify-between py-1">
          <span className="text-[10px] font-semibold text-[#A0AEC0]">Defined</span>
          <span className="text-[10px] font-bold tracking-[0.08em] text-[#4A5568] whitespace-nowrap" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>STRATEGIC CONTEXT</span>
          <span className="text-[10px] font-semibold text-[#A0AEC0]">Unclear</span>
        </div>

        {/* Plot — each quadrant is a clickable profile */}
        <div className="relative flex-1">
          <div className="grid grid-cols-2 grid-rows-2 gap-2 sm:aspect-square">
            {cells.map((id) => {
              const p = PROFILES.find((x) => x.id === id)!;
              const Icon = PROFILE_ICON[id];
              const active = id === selectedId;
              const dimmed = !selectedId; // nothing picked yet — dim each cell individually so hover can clear just that one
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className={`relative rounded-xl p-3 sm:p-5 min-h-[150px] flex flex-col items-start text-left transition-all duration-150 hover:-translate-y-0.5 ${dimmed ? 'opacity-70 blur-[1px] hover:opacity-100 hover:blur-none' : ''}`}
                  style={{ backgroundColor: hexA(p.color, active ? 0.22 : 0.07), border: active ? `2px solid ${p.color}` : '1px solid #E2E8F0', boxShadow: active ? `0 0 0 3px ${hexA(p.color, 0.18)}` : 'none' }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Icon size={16} style={{ color: p.color }} className="shrink-0" />
                    <span className="text-[12.5px] font-bold leading-tight" style={{ color: active ? DARK : '#2D3748' }}>{p.name}</span>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.04em] leading-[1.35]" style={{ color: '#A0AEC0' }}>{p.quadrantTag}</span>
                  {active && (
                    <div className="mt-3 sm:mt-4">
                      <p className="text-[13px] sm:text-[14.5px] font-semibold text-[#1A202C] leading-[1.4] mb-1.5">&ldquo;{p.results.output.headline}&rdquo;</p>
                      <p className="text-[12px] sm:text-[13px] text-[#4A5568] leading-[1.55]">{p.summary}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Overlay inviting a click, sat over the blurred quadrants — the buttons underneath stay clickable */}
          {!selectedId && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-6">
              <div className="rounded-xl px-4 py-3.5 text-center" style={{ backgroundColor: 'rgba(255,255,255,0.94)', border: `1.5px solid ${PALE_BORDER}`, boxShadow: '0 4px 16px rgba(30,58,95,0.12)' }}>
                <div className="w-9 h-9 rounded-full flex items-center justify-center mx-auto mb-2" style={{ backgroundColor: '#EAF0F8' }}>
                  <Compass size={17} style={{ color: ACCENT }} />
                </div>
                <p className="text-[13.5px] font-bold text-[#1A202C] leading-tight">Pick a quadrant to begin</p>
                <p className="text-[11.5px] text-[#718096] mt-1 leading-[1.4] max-w-[190px]">Click one to see what that position means</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* X axis */}
      <div className="flex justify-between items-center mt-2 pl-8">
        <span className="text-[10px] font-semibold text-[#A0AEC0]">Conventional</span>
        <span className="text-[10px] font-bold tracking-[0.08em] text-[#4A5568]">WORK ENVIRONMENT</span>
        <span className="text-[10px] font-semibold text-[#A0AEC0]">Innovative</span>
      </div>
    </div>
  );
}


/* ============================================================================
   How the scoring works — dimensions → two axis scores → matrix placement.
   Mirrors the real engine in data/innovationReadinessPersonas.ts (computeAxisScores,
   quadrantForScores). Keep the two in sync if the scoring rules change.
   ============================================================================ */
const SC_ACCENT = '#2B4C7E';
const WE_ACCENT = '#2C9A94';

const AXES: { title: string; accent: string; icon: LucideIcon; question: string; sources: string[]; measures: string[] }[] = [
  {
    title: 'Strategic Context',
    accent: SC_ACCENT,
    icon: Compass,
    question: 'Is there a clear, communicated reason to use AI, and the rules to do it safely?',
    sources: ['Organisational Motivation', 'Governance questions from Management Practices'],
    measures: ['AI strategy definition and leadership vision', 'Whether that vision reaches every level', 'Measurable AI goals tied to business priorities', 'AI in the budgeting process', 'Clarity on which AI tools to use', 'Data availability and data governance', 'Balance of AI risk and innovation'],
  },
  {
    title: 'Work Environment',
    accent: WE_ACCENT,
    icon: FlaskConical,
    question: 'Can people actually try, test and scale AI ideas in their day-to-day work?',
    sources: ['Management Practices', 'Resources & Teamwork'],
    measures: ['Experimentation mechanisms (sandboxes, pilots)', 'How quickly new ideas get approved', 'Open information flow and networks', 'Time, budget, skills and tools', 'Diverse, high-trust teams', 'Whether people can speak up to management'],
  },
];

const SCORING_STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Users, title: 'Answer', body: 'Each statement is rated from 1 (strongly disagree) to 5 (strongly agree). "Not applicable" (or "I don\'t know" where it fits) is always allowed and never counts against you.' },
  { icon: Layers, title: 'Average', body: 'Answers are averaged within each category, every question weighted equally, so no single question can swing the result.' },
  { icon: Target, title: 'Combine', body: 'Category averages roll up into two scores: Strategic Context and Work Environment, each on the same 1–5 scale.' },
  { icon: LayoutGrid, title: 'Place', body: 'Based on your results across both factors, you are placed in the matrix quadrant that best reflects where your organisation stands today.' },
];

/* One factor: title + main question always visible; "what it measures" and sources behind a toggle */
const AxisCard: React.FC<{ axis: (typeof AXES)[number] }> = ({ axis: a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl p-4" style={{ backgroundColor: hexA(a.accent, 0.05), border: `1px solid ${hexA(a.accent, 0.25)}` }}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="w-full flex items-start gap-2.5 text-left">
        <span className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center" style={{ backgroundColor: hexA(a.accent, 0.14) }}>
          <a.icon size={17} style={{ color: a.accent }} />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-bold text-[#1A202C] leading-tight">{a.title}</span>
          <span className="block text-[13px] text-[#2D3748] font-medium leading-[1.5] mt-1">{a.question}</span>
        </span>
        <span className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center" style={{ backgroundColor: hexA(a.accent, open ? 0.18 : 0.1) }}>
          <ChevronDown size={14} style={{ color: a.accent, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
        </span>
      </button>
      {open && (
        <div className="mt-4 pl-[46px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.06em] mb-1.5" style={{ color: a.accent }}>What it measures</p>
          <ul className="space-y-1 mb-3">
            {a.measures.map((m) => (
              <li key={m} className="text-[12.5px] text-[#4A5568] leading-[1.45] flex items-start gap-1.5">
                <span className="w-1 h-1 rounded-full shrink-0 mt-[7px]" style={{ backgroundColor: a.accent }} />
                <span>{m}</span>
              </li>
            ))}
          </ul>
          <div className="pt-3" style={{ borderTop: `1px dashed ${hexA(a.accent, 0.3)}` }}>
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#A0AEC0] mb-1.5">Built from</p>
            <div className="flex flex-wrap gap-1.5">
              {a.sources.map((s) => (
                <span key={s} className="text-[11px] font-medium rounded-full px-2.5 py-1" style={{ backgroundColor: '#FFFFFF', border: `1px solid ${hexA(a.accent, 0.3)}`, color: '#2D3748' }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* Top of Phase 1: the two axes the whole survey rolls up into */
const TwoFactors: React.FC = () => (
  <div className="rounded-2xl p-5 sm:p-6 mb-8" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
    <h3 className="text-[18px] md:text-[20px] font-bold text-[#1A202C] mb-2">Two factors drive AI readiness</h3>
    <p className="text-[14px] text-[#4A5568] leading-[1.6] max-w-[760px] mb-6">
      Every scored question feeds one of two axes. Strategic Context asks whether the organisation knows where it is going with AI. Work Environment asks whether its people can actually get there. You need both: one without the other is where most AI programmes stall.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      {AXES.map((a) => (
        <AxisCard key={a.title} axis={a} />
      ))}
    </div>

    <p className="flex items-start gap-2 text-[12.5px] text-[#718096] leading-[1.55] mt-4">
      <Eye size={14} className="shrink-0 mt-[3px]" style={{ color: '#A0AEC0' }} />
      <span>
        <span className="font-semibold text-[#4A5568]">Not plotted on the matrix:</span> Demographics and AI Literacy &amp; Perceptions aren&rsquo;t scored. They add context, used to compare groups such as seniority, department or location, and to help interpret the two scores.
      </span>
    </p>
  </div>
);

/* Below the pillars + matrix: how answers turn into a quadrant */
const ScoringExplainer: React.FC = () => (
  <div className="rounded-2xl p-5 sm:p-6 mt-8" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
    <h3 className="text-[18px] md:text-[20px] font-bold text-[#1A202C] mb-4">How the scoring works</h3>

    {/* Four steps from answer to quadrant */}
    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A0AEC0] mb-3">From answers to a quadrant</p>
    <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {SCORING_STEPS.map((s, i) => (
        <li key={s.title} className="rounded-xl p-4" style={{ backgroundColor: '#F7FAFC', border: '1px solid #E2E8F0' }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: DARK }}>{i + 1}</span>
            <s.icon size={15} style={{ color: ACCENT }} />
            <p className="text-[14px] font-bold text-[#1A202C]">{s.title}</p>
          </div>
          <p className="text-[12.5px] text-[#4A5568] leading-[1.55]">{s.body}</p>
        </li>
      ))}
    </ol>
  </div>
);

/* Small heading above each group of survey cards */
const GroupLabel: React.FC<{ title: string; note: string; accent: string }> = ({ title, note, accent }) => (
  <div className="flex items-baseline justify-between gap-2 mb-3 pb-2" style={{ borderBottom: `2px solid ${hexA(accent, 0.3)}` }}>
    <p className="text-[13px] font-bold text-[#1A202C]">{title}</p>
    <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em]" style={{ color: accent }}>{note}</span>
  </div>
);

/* How the survey turns into the output: 3 scored pillars + 2 context categories → segmented report & roadmap */
const SurveyToReport: React.FC = () => (
  <div className="mt-6 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-3 md:gap-4" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
    <div className="flex-1 rounded-lg p-3" style={{ backgroundColor: hexA(ACCENT, 0.06), border: `1px solid ${hexA(ACCENT, 0.2)}` }}>
      <p className="text-[13px] font-bold text-[#1A202C]">3 pillar scores</p>
      <p className="text-[12px] text-[#718096] leading-[1.5] mt-0.5">Where you sit on Strategic Context and Work Environment</p>
    </div>
    <Plus size={18} className="shrink-0 self-center" style={{ color: '#A0AEC0' }} />
    <div className="flex-1 rounded-lg p-3" style={{ backgroundColor: hexA('#718096', 0.06), border: `1px solid ${hexA('#718096', 0.2)}` }}>
      <p className="text-[13px] font-bold text-[#1A202C]">2 profile lenses</p>
      <p className="text-[12px] text-[#718096] leading-[1.5] mt-0.5">Who answered, and how skilled and confident they feel about AI</p>
    </div>
    <ArrowRight size={18} className="shrink-0 self-center rotate-90 md:rotate-0" style={{ color: DARK }} />
    <div className="flex-[1.3] rounded-lg p-3" style={{ backgroundColor: hexA(DARK, 0.08), border: `1.5px solid ${DARK}` }}>
      <p className="text-[13px] font-bold text-[#1A202C]">Your readiness report</p>
      <ul className="mt-1 space-y-0.5">
        <li className="text-[12px] text-[#4A5568] leading-[1.5] flex items-start gap-1.5"><Users size={12} className="shrink-0 mt-[3px]" style={{ color: DARK }} />Results segmented by demographic</li>
        <li className="text-[12px] text-[#4A5568] leading-[1.5] flex items-start gap-1.5"><Compass size={12} className="shrink-0 mt-[3px]" style={{ color: DARK }} />A tailored roadmap of next steps</li>
      </ul>
    </div>
  </div>
);

/* ---------- collapsed-by-default survey-category card, Phase 1 left column ---------- */
const SurveySectionCard: React.FC<{ title: string; color: string; icon: LucideIcon; description: string; why: string; insights: InsightPoint[] }> = ({ title, color, icon: Icon, description, insights }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl p-4 relative h-full" style={{ backgroundColor: hexA(color, 0.06), border: `1px solid ${hexA(color, 0.28)}`, borderTop: `3px solid ${color}` }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Hide why we ask this' : 'See why we ask this'}
        title={open ? 'Hide why we ask this' : 'See why we ask this'}
        className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
        style={{ backgroundColor: hexA(color, open ? 0.16 : 0.08) }}
      >
        <ChevronDown size={14} style={{ color: color, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
      </button>
      {/* Stacked layout so it reads well as one of five narrow columns */}
      <div className="cursor-pointer" onClick={() => setOpen((o) => !o)}>
        <span className="w-9 h-9 rounded-lg flex items-center justify-center mb-2.5" style={{ backgroundColor: hexA(color, 0.1) }}>
          <Icon size={17} style={{ color: color }} />
        </span>
        <p className="text-[14.5px] font-bold text-[#1A202C] leading-tight pr-6">{title}</p>
        {/* Description and pills share one grid cell, so the card is always sized to the taller of the
            two and doesn't resize on toggle; only visibility changes. */}
        <div className="grid mt-2">
          <p style={{ gridArea: '1 / 1' }} className={`text-[13px] text-[#718096] leading-[1.5] ${open ? 'invisible' : ''}`} aria-hidden={open}>{description}</p>
          <div style={{ gridArea: '1 / 1' }} className={`flex flex-col items-start gap-1 ${open ? '' : 'invisible'}`} aria-hidden={!open}>
            {insights.map((pt, i) => (
              <div key={i} className="inline-flex items-center gap-1.5 rounded-full pl-1 pr-2.5 py-0.5 max-w-full" style={{ backgroundColor: hexA(color, 0.06), border: `1px solid ${hexA(color, 0.18)}` }}>
                <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: hexA(color, 0.14) }}>
                  <pt.icon size={10} style={{ color: color }} />
                </span>
                <span className="text-[11.5px] font-medium text-[#2D3748] leading-[1.35] truncate">{pt.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   Per-persona evidence callout — one verified, independently-sourced statistic
   grounding the roadmap. Content lives in readinessData.ts (results.evidence).
   Never a consulting firm's own research — academic, government or vendor-survey only.
   ============================================================================ */

const EVIDENCE_ICON: Record<Evidence['icon'], LucideIcon> = {
  compass: Compass,
  target: Target,
  users: Users,
  shield: Shield,
  warning: AlertTriangle,
  trophy: Trophy,
  'trending-up': TrendingUp,
};

/* Readable per-persona accent for the callout (some profile colours are too light for text) */
const EVIDENCE_ACCENT: Record<ProfileId, string> = {
  'sitting-duck': '#2D3748',
  'disconnected-antenna': '#2C9A94',
  'island-of-creativity': '#2B4C7E',
  'systematic-innovator': '#B8860B',
};

const EvidenceCallout: React.FC<{ evidence: Evidence; accent: string }> = ({ evidence, accent }) => {
  const Icon = EVIDENCE_ICON[evidence.icon];
  return (
    <div className="flex items-start gap-3 rounded-xl p-4" style={{ backgroundColor: hexA(accent, 0.06), border: `1px solid ${hexA(accent, 0.22)}` }}>
      <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: hexA(accent, 0.13) }}>
        <Icon size={18} style={{ color: accent }} />
      </span>
      <div className="min-w-0">
        <p className="text-[13.5px] leading-[1.5] text-[#2D3748]">
          <span className="font-bold" style={{ color: accent }}>{evidence.figure}</span> {evidence.statement}
        </p>
        <p className="text-[11px] text-[#A0AEC0] mt-1.5">Source: {evidence.source}</p>
      </div>
    </div>
  );
};

/* ---------- Phase 2: OXYGY's offerings for this quadrant, the primary visual — not a score ---------- */
const OFFERING_ICON: Record<Offering['icon'], LucideIcon> = {
  compass: Compass,
  graduationCap: GraduationCap,
  flask: FlaskConical,
  shield: Shield,
  refresh: RefreshCw,
  broadcast: Share2,
  target: Target,
};

const OfferingCard: React.FC<{ offering: Offering; accent: string }> = ({ offering, accent }) => {
  const Icon = OFFERING_ICON[offering.icon];
  return (
    <div className="rounded-xl p-4 flex flex-col h-full" style={{ backgroundColor: hexA(accent, 0.04), border: `1px solid ${hexA(accent, 0.2)}` }}>
      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: hexA(accent, 0.15) }}>
          <Icon size={19} style={{ color: accent }} />
        </span>
        <p className="text-[14.5px] font-bold text-[#1A202C] leading-tight">{offering.title}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 self-start text-[10.5px] font-bold uppercase tracking-[0.05em] px-2.5 py-1 rounded-full mb-3" style={{ backgroundColor: hexA(accent, 0.1), color: accent }}>
        <Clock size={11} /> {offering.duration}
      </span>
      <p className="text-[12.5px] text-[#4A5568] leading-[1.55] mb-3">{offering.description}</p>
      <div className="mt-auto rounded-lg p-3" style={{ backgroundColor: '#FFFFFF', border: `1px solid ${hexA(accent, 0.2)}` }}>
        <p className="text-[10px] font-bold uppercase tracking-[0.06em] mb-1" style={{ color: accent }}>For you</p>
        <p className="text-[12.5px] text-[#2D3748] leading-[1.5]">{offering.valueAdd}</p>
      </div>
      {offering.href && (
        <a href={offering.href} className="inline-flex items-center gap-1 text-[12px] font-bold mt-3 hover:underline" style={{ color: accent }}>
          Explore this offering &rarr;
        </a>
      )}
    </div>
  );
};

/* Small "Phase N" eyebrow badge, consistent across both phase blocks */
/* ---------- Phase 2: what the report contains, so the roadmap reads as one part of it ---------- */
const REPORT_CONTENTS: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: LayoutGrid, title: 'Readiness scores', description: 'Where you stand on both factors and across each survey area.' },
  { icon: Layers, title: 'Team-by-team view', description: 'Results split by function, e.g. operations vs sales.' },
  { icon: Users, title: 'Stakeholder insights', description: 'Findings from leadership and key stakeholder interviews.' },
  { icon: Compass, title: 'Roadmap & guardrails', description: 'Tailored next steps, and what not to do right now.' },
];

const ReportContents: React.FC = () => (
  <>
    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A0AEC0] mt-6 mb-3">What's in your report</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {REPORT_CONTENTS.map(({ icon: Icon, title, description }) => (
        <div key={title} className="rounded-xl p-4" style={{ backgroundColor: '#F7FAFC', border: '1px solid #E2E8F0' }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: '#EAF0F8' }}>
            <Icon size={16} style={{ color: DARK }} />
          </div>
          <p className="text-[14px] font-bold text-[#1A202C] mb-1">{title}</p>
          <p className="text-[12.5px] text-[#718096] leading-[1.5]">{description}</p>
        </div>
      ))}
    </div>
  </>
);

const PhaseBadge: React.FC<{ n: 1 | 2 }> = ({ n }) => (
  <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] px-2.5 py-1 rounded-full shrink-0" style={{ backgroundColor: '#EAF0F8', color: DARK, border: `1px solid ${PALE_BORDER}` }}>
    Phase {n}
  </span>
);

export const ReadinessAssessment: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ProfileId | null>(null);
  const profile = PROFILES.find((p) => p.id === selectedId) ?? null;
  const isPlaceholder = !profile;
  const displayProfile = profile ?? PROFILES[0]; // blurred preview before a choice is made

  const goHome = (e: React.MouseEvent) => {
    e.preventDefault();
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const evidenceAccent = EVIDENCE_ACCENT[displayProfile.id];

  return (
    <div className="min-h-screen bg-white pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6">

        {/* Breadcrumb */}
        <a href="#" onClick={goHome} className="inline-flex items-center gap-1.5 text-[14px] mb-8 transition-colors hover:text-[#1E3A5F]" style={{ color: '#718096' }}>
          <ArrowLeft size={16} /> Home
        </a>

        {/* Title */}
        <div className="mb-4 text-center">
          <div className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full mb-6" style={{ backgroundColor: '#EAF0F8', color: DARK, border: `1px solid ${PALE_BORDER}` }}>
            AI Readiness
          </div>
          <h1 className="text-[36px] md:text-[48px] font-bold text-[#1A202C] leading-[1.15] mb-6">
            AI transformation looks different<br />
            for <span className="relative inline-block">
              everyone
              <span className="absolute left-0 -bottom-1 w-full h-[4px] rounded-full opacity-80" style={{ backgroundColor: DARK }} />
            </span>
          </h1>
        </div>

        {/* Problem-first framing — the "why", ahead of any method */}
        <p className="text-[16px] md:text-[18px] text-[#4A5568] text-center max-w-[620px] mx-auto mb-6 leading-[1.6]">
          Struggling to get AI traction, or unsure if leadership and the frontline even agree on where things stand? This is where you find out, and where the next move gets decided.
        </p>

        {/* Primary CTA, up front so the ask isn't buried at the bottom of the page */}
        <div className="flex justify-center mb-8">
          <a
            href="#innovation-readiness"
            className="inline-flex items-center gap-2 text-white font-semibold rounded-full transition-all duration-150 hover:-translate-y-0.5"
            style={{ backgroundColor: DARK, padding: '14px 28px', fontSize: '15px', textDecoration: 'none' }}
          >
            Take the AI Readiness Assessment
            <ArrowRight size={16} />
          </a>
        </div>

        {/* Fun fact */}
        <div className="mb-8">
          <div className="relative rounded-2xl px-8 md:px-12 py-8 text-center overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(30,58,95,0.12) 0%, rgba(43,76,126,0.06) 50%, rgba(30,58,95,0.10) 100%)', border: `1.5px solid ${PALE_BORDER}` }}>
            <div className="absolute top-3 left-4 flex gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: DARK, opacity: 0.4 }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ACCENT, opacity: 0.6 }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: DARK, opacity: 0.3 }} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] mb-3" style={{ color: DARK }}>Did you know?</p>
            <p className="text-[17px] md:text-[19px] text-[#2D3748] font-medium leading-[1.6]">
              <span className="font-bold" style={{ color: DARK }}>95% of enterprise generative-AI pilots</span> deliver no measurable return to the business.
            </p>
            <p className="text-[15px] text-[#718096] leading-[1.6] mt-2">
              The difference is rarely the technology. It's whether the organisation was ready for it.{' '}
              <span className="text-[13px] text-[#A0AEC0]">Source: MIT Project NANDA, &ldquo;State of AI in Business&rdquo;, 2025.</span>
            </p>
          </div>
        </div>

        {/* ============ PHASE 1 — AI READINESS SURVEY ============ */}
        <div className="rounded-2xl p-6 sm:p-8 mb-6" style={{ backgroundColor: '#F7FAFC', border: '1px solid #E2E8F0' }}>
          <div className="flex items-center gap-3 mb-2">
            <PhaseBadge n={1} />
            <h2 className="text-[20px] md:text-[24px] font-bold text-[#1A202C]">AI Readiness Survey</h2>
          </div>
          <p className="text-[14px] text-[#718096] max-w-[760px] mb-7 leading-[1.6]">{PHASE1_WHY}</p>

          <TwoFactors />

          {/* What we ask: 2 profile categories (context) on top, 3 scored pillars below, feeding the report */}
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A0AEC0] mb-3">What we ask</p>
          <div className="mb-10">
            <GroupLabel title="Respondent profile" note="Context, not scored" accent="#718096" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch mb-6">
              {SURVEY_CATEGORIES.filter((c) => c.group === 'profile').map((cat) => (
                <SurveySectionCard key={cat.id} title={cat.title} color={cat.color} icon={cat.icon} description={cat.description} why={cat.why} insights={cat.insights} />
              ))}
            </div>

            <GroupLabel title="Readiness pillars" note="Scored" accent={ACCENT} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
              {SURVEY_CATEGORIES.filter((c) => c.group === 'pillar').map((cat) => (
                <SurveySectionCard key={cat.id} title={cat.title} color={cat.color} icon={cat.icon} description={cat.description} why={cat.why} insights={cat.insights} />
              ))}
            </div>

            <SurveyToReport />
          </div>

          {/* Matrix, centred — clicking a quadrant reveals its definition inside the box */}
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A0AEC0] mb-3 text-center">Where it places you</p>
          <div className="max-w-[580px] mx-auto">
            <MatrixSelector selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          <ScoringExplainer />

          {/* Trust line */}
          <p className="text-[12px] text-[#A0AEC0] leading-[1.6] mt-7 pt-5 text-center" style={{ borderTop: '1px solid #E2E8F0' }}>
            Answers are analysed in aggregate, typically across 50&ndash;100 respondents, and paired with interviews.
          </p>
        </div>

        {/* ============ PHASE 2 — YOUR OUTPUTS ============ */}
        <div className="rounded-2xl p-6 md:p-8 mb-4" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
          <div className="flex items-center gap-3 mb-2">
            <PhaseBadge n={2} />
            <h2 className="text-[20px] md:text-[24px] font-bold text-[#1A202C]">Your outputs</h2>
          </div>
          <p className="text-[14px] text-[#718096] max-w-[760px] leading-[1.6]">
            You receive a report built on your organisation's data from the AI Readiness Assessment, including a tailored roadmap that helps your teams adopt AI in ways that directly support your business objectives.
          </p>
          <p className="text-[14px] text-[#718096] max-w-[760px] leading-[1.6] mt-3">
            Alongside the survey, the process includes interviews with your leadership and key stakeholders, so the report reflects both the data and the people driving your AI agenda.
          </p>

          <ReportContents />

          {isPlaceholder ? (
            <div className="rounded-2xl flex flex-col items-center justify-center text-center px-6 py-14 mt-5" style={{ backgroundColor: '#F7FAFC', border: `1.5px dashed ${PALE_BORDER}` }}>
              <p className="text-[15px] font-bold text-[#1A202C]">Pick your profile in Phase 1 first</p>
              <p className="text-[13.5px] text-[#718096] mt-1">Your roadmap depends on where the survey places you.</p>
            </div>
          ) : (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A0AEC0] mt-8 mb-3">Sample roadmap</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayProfile.results.offerings.map((o) => (
                  <OfferingCard key={o.title} offering={o} accent={displayProfile.color} />
                ))}
              </div>

              <div className="rounded-xl p-4 sm:p-5 mt-6" style={{ backgroundColor: '#FFF5F5', border: '1px solid #FED7D7' }}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={16} style={{ color: '#C53030' }} />
                  <p className="text-[13.5px] font-bold" style={{ color: '#C53030' }}>Guardrails — what not to do right now</p>
                </div>
                <ul className="space-y-2 mb-4">
                  {displayProfile.results.decisions.guardrails.map((g, i) => (
                    <li key={i} className="flex items-start gap-2 text-[12.5px] text-[#742A2A] leading-[1.5]">
                      <span className="shrink-0 mt-[7px] w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#C53030' }} />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] mb-2" style={{ color: '#C53030' }}>Why this matters</p>
                <EvidenceCallout evidence={displayProfile.results.evidence} accent={evidenceAccent} />
              </div>
            </>
          )}
        </div>

        <ArtifactClosing
          summaryText="Knowing where you stand is step zero. Take the full assessment to see where you and your organisation stand, individually and in aggregate."
          secondaryCtaLabel="Talk to us about your AI readiness"
          secondaryCtaHref="mailto:uk@oxygyconsulting.com"
          accentColor={DARK}
        />
      </div>
    </div>
  );
};
