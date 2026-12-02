// Question bank for the AI Change & Innovation Readiness Assessment (individual survey).
// Source: the assessment JSON supplied directly for this build. Field names below (`label`,
// `scored`, `subgroup`, etc.) map 1:1 onto that JSON's `text`/`scored`/`subgroup` fields — this
// file is a typed transcription, not a redesign.
//
// Two things the source JSON left unresolved, flagged here rather than silently decided:
//
// 1. `axes.strategic_context` originally included a "management_practices_governance_subset" that
//    also fed Work Environment. Per the 2 Dec review, the two governance items (mp_risk_balance,
//    mp_governance_recognition) now sit in Organisational Motivation and feed Strategic Context
//    only. Their ids keep the `mp_` prefix so existing saved answers still line up.
// 2. `mp_experimentation_describe` is "conditional_on": "mp_experimentation_space", but that
//    trigger question is a 1–5 Likert, not yes/no. Implemented as: the follow-up appears once the
//    Likert answer is 4 or 5 ("Somewhat agree"/"Strongly agree"). That threshold is a guess.
// 3. `rt_tool_satisfaction` ("tool_usage") has no defined list of tools — the source only implies
//    "whatever tools the respondent has access to". A placeholder tool list is used below; swap for
//    a real one (e.g. the client's approved tools) when available. For each tool it captures
//    frequency of use (stored under `rt_tool_satisfaction_frequency`, context only, not scored) and
//    satisfaction (stored under `rt_tool_satisfaction`, scored, 1–5 or N/A).
// 4. `demo_location` is `open_text` in the source with a note "Open field or country/region
//    dropdown" — implemented as open text since that's the literal type given.
// 5. The "Supervisory Encouragement" category exists in the source but has zero questions
//    ("status": "pending" — not yet written). It is intentionally left out of
//    `SURVEY_CATEGORY_ORDER` so the form doesn't render an empty step; add it once questions exist.

export type QuestionType = 'likert' | 'likert_multi' | 'tool_usage' | 'single_select' | 'open_text';

/** Frequency scale for the per-tool usage question. Context only, never scored. */
export const TOOL_FREQUENCY_OPTIONS = ['Never', 'Rarely', 'Monthly', 'Weekly', 'Daily'];

export type SurveyCategoryId =
  | 'demographics'
  | 'aiLiteracyPerceptions'
  | 'organisationalMotivation'
  | 'managementPractices'
  | 'resourcesTeamwork';

export const SURVEY_CATEGORY_ORDER: SurveyCategoryId[] = [
  'demographics',
  'aiLiteracyPerceptions',
  'organisationalMotivation',
  'managementPractices',
  'resourcesTeamwork',
];

export const SURVEY_CATEGORY_LABELS: Record<SurveyCategoryId, string> = {
  demographics: 'Demographics',
  aiLiteracyPerceptions: 'AI Literacy & Perceptions',
  organisationalMotivation: 'Organisational Motivation',
  managementPractices: 'Management Practices',
  resourcesTeamwork: 'Resources & Teamwork',
};

export const LIKERT_LABELS = ['Strongly Disagree', 'Somewhat Disagree', 'Neutral', 'Somewhat Agree', 'Strongly Agree'];

/** Stored answer for "I don't know". A string, so scoring (numbers only) excludes it, same as N/A. */
export const DONT_KNOW = 'dont_know';

/** A single answer: 1–5 for likert, null for Not Applicable, DONT_KNOW for "I don't know",
 * a string for single_select/open_text, or a per-item map for likert_multi / tool_usage
 * (tool→rating for satisfaction, tool→frequency label for `<id>_frequency`). */
export type AnswerValue = number | null | string | Record<string, number | string | null> | undefined;
export type SurveyAnswers = Record<string, AnswerValue>;

export interface SurveyQuestion {
  id: string;
  category: SurveyCategoryId;
  type: QuestionType;
  label: string;
  /** single_select only */
  options?: string[];
  /** Groups AI Literacy (scored) vs AI Perceptions (context only) within one category screen. */
  subgroup?: string;
  /** Whether this question feeds a category/axis average. False = shown for context only. */
  scored: boolean;
  /** likert/likert_multi only — Not Applicable is always offered and always excluded from scoring. */
  allowNotApplicable?: boolean;
  /** likert only — also offer "I don't know", for organisation-level facts a respondent may not
   * be in a position to judge. Excluded from scoring, like N/A. */
  allowDontKnow?: boolean;
  /** open_text follow-ups that only appear after a specific answer elsewhere in the category. */
  conditionalOn?: string;
  /** GUESS (see file header, point 2): Likert value on `conditionalOn` that reveals this question. */
  conditionalMinValue?: number;
  /** likert_multi / tool_usage only — placeholder rating targets (see file header, point 3). */
  multiItems?: string[];
}

export const QUESTION_BANK: SurveyQuestion[] = [
  // ---------------- Demographics (not scored — used for cross-cuts only) ----------------
  { id: 'demo_role_level', category: 'demographics', type: 'single_select', scored: false, label: 'What is your role level?', options: ['Individual contributor', 'Team lead / supervisor', 'Middle management', 'Senior leadership / C-suite'] },
  { id: 'demo_department', category: 'demographics', type: 'single_select', scored: false, label: 'Which department or function do you work in?', options: ['HR', 'Finance', 'Operations', 'Technology / IT', 'Sales & Marketing', 'Legal & Compliance', 'Strategy', 'Other (please specify)'] },
  { id: 'demo_tenure', category: 'demographics', type: 'single_select', scored: false, label: 'How long have you been with the organisation?', options: ['Less than 1 year', '1–3 years', '3–5 years', '5–10 years', 'More than 10 years'] },
  { id: 'demo_location', category: 'demographics', type: 'open_text', scored: false, label: 'Where are you based?' },

  // ---------------- AI Literacy & Perceptions ----------------
  // AI Literacy subgroup is scored; AI Perceptions subgroup is context only (per source scoring_note).
  { id: 'lit_uses_genai', category: 'aiLiteracyPerceptions', type: 'likert', scored: true, allowNotApplicable: true, subgroup: 'AI Literacy', label: 'You regularly use generative AI tools (ChatGPT, CoPilot, Claude) to complete tasks at work' },
  { id: 'lit_prompting', category: 'aiLiteracyPerceptions', type: 'likert', scored: true, allowNotApplicable: true, subgroup: 'AI Literacy', label: 'You can write effective prompts and provide the right context to get useful outputs from AI tools' },
  { id: 'lit_tool_fit', category: 'aiLiteracyPerceptions', type: 'likert', scored: true, allowNotApplicable: true, subgroup: 'AI Literacy', label: 'You can assess whether an AI tool is appropriate for a given task before using it' },
  { id: 'lit_seeks_tools', category: 'aiLiteracyPerceptions', type: 'likert', scored: true, allowNotApplicable: true, subgroup: 'AI Literacy', label: 'You actively seek out new AI tools or features relevant to your work' },
  { id: 'perc_job_concern', category: 'aiLiteracyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'You are concerned that AI will negatively affect your job or role' },
  { id: 'perc_keep_up_skills', category: 'aiLiteracyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'You have the skills needed to keep up with AI developments in your field' },
  { id: 'perc_effectiveness_belief', category: 'aiLiteracyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'You believe AI will make your work more effective, rather than replace it' },
  { id: 'perc_routine_tasks', category: 'aiLiteracyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'A significant portion of your weekly tasks are routine and follow a predictable pattern' },
  { id: 'perc_judgment_complexity', category: 'aiLiteracyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'Your role involves a high degree of judgment and complexity' },

  // ---------------- Organisational Motivation (→ Strategic Context axis) ----------------
  { id: 'om_primary_goal', category: 'organisationalMotivation', type: 'single_select', scored: false, label: 'In your view, what is the primary goal of AI in your organisation?', options: ['Improving individual productivity', 'Improving process efficiency', 'Enhancing customer experience', 'Developing new products or services', 'All of the above', "I don't know"] },
  { id: 'om_top_mgmt_vision', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: 'Top management has a clear vision and commitment to AI adoption' },
  { id: 'om_manager_communication', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: "Your people manager effectively communicates the organisation's AI vision to their teams" },
  { id: 'om_vision_shared', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: 'The AI vision is understood and shared at all levels of your organisation' },
  { id: 'om_priorities_communicated', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: 'Your organisation has communicated how AI contributes to achieving business priorities' },
  { id: 'om_risk_management', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation actively manages risks around unofficial or ungoverned AI use' },
  // Added after the 2 Dec review with Edoardo (goals, budget, tools, data, data governance).
  // Draft wording — tools / data / data-governance items pending Yuji's review.
  { id: 'om_measurable_goals', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation has clear, measurable AI goals and success measures tied to its strategic priorities' },
  { id: 'om_ai_budgeting', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: "AI is factored into your organisation's budgeting and planning process" },
  { id: 'om_tool_clarity', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Leadership has made clear which AI tools employees should use' },
  { id: 'om_data_availability', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'The data that employees need to use AI tools is available and accessible' },
  { id: 'om_data_governance', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation has a clear data strategy, including who is responsible for data and which data can and cannot be used with AI' },
  // Governance items moved from Management Practices (2 Dec review) — Strategic Context only.
  { id: 'mp_risk_balance', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: "Your organisation encourages people to try AI tools, while keeping clear limits on how they're used" },
  { id: 'mp_governance_recognition', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation has dedicated governance to recognise and reward innovation and AI-related contributions in a transparent, fair, and agile manner' },

  // ---------------- Management Practices (→ Work Environment axis) ----------------
  { id: 'mp_communication_flow', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, label: 'Your organisation has an open and active communication flow for sharing information and ideas' },
  { id: 'mp_experimentation_space', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation has a dedicated space or mechanism for experimenting with AI-enabled ideas (e.g. innovation challenges, sandboxes, pilot programmes)' },
  { id: 'mp_experimentation_describe', category: 'managementPractices', type: 'open_text', scored: false, conditionalOn: 'mp_experimentation_space', conditionalMinValue: 4, label: 'If yes, please describe the initiative' },
  { id: 'mp_networks', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation actively develops internal and external networks to drive AI innovation' },
  { id: 'mp_approval_speed', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, label: 'There is a clear and timely process for approving new approaches and AI tools' },

  // ---------------- Resources & Teamwork (→ Work Environment axis) ----------------
  { id: 'rt_time', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Your organisation allows sufficient time to explore and develop new ideas' },
  { id: 'rt_right_people', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Your organisation has the right people with the right competencies to support AI adoption' },
  { id: 'rt_budget', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'Your organisation has allocated dedicated resources or budget specifically for AI initiatives' },
  { id: 'rt_upskilling_opportunities', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Your organisation provides ongoing opportunities to develop your AI skills' },
  { id: 'rt_upskilling_quality', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'AI upskilling is effective, customised, and hands-on' },
  { id: 'rt_team_diversity', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Teams are set up to maximise diversity in terms of competencies, experiences, and knowledge' },
  { id: 'rt_trust', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'There is a high level of interpersonal trust and openness to share ideas within teams and with management' },
  { id: 'rt_team_idea_generation', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Teams are effective at generating and developing new ideas together' },
  // GUESS (see file header, point 3): placeholder tool list — source gives no fixed tool list.
  { id: 'rt_tool_satisfaction', category: 'resourcesTeamwork', type: 'tool_usage', scored: true, allowNotApplicable: true, label: 'For each AI tool available to you, how often do you use it, and how satisfied are you with it?', multiItems: ['ChatGPT', 'Microsoft Copilot', 'Claude', 'Other internal tool'] },
];


export const questionsForCategory = (category: SurveyCategoryId): SurveyQuestion[] =>
  QUESTION_BANK.filter((q) => q.category === category);
