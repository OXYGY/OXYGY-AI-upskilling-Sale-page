// Question bank for the AI Change & Innovation Readiness Assessment (individual survey).
// Source: the assessment JSON supplied directly for this build. Field names below (`label`,
// `scored`, `subgroup`, etc.) map 1:1 onto that JSON's `text`/`scored`/`subgroup` fields — this
// file is a typed transcription, not a redesign.
//
// Two things the source JSON left unresolved, flagged here rather than silently decided:
//
// 1. `axes.strategic_context` includes a "management_practices_governance_subset". Per the 2 Dec
//    review, the two governance items (mp_risk_balance, mp_governance_recognition) are asked in
//    Management Practices but scored under Strategic Context only (`axis` override below), so no
//    question counts towards both axes.
// 2. `mp_experimentation_describe` is "conditional_on": "mp_experimentation_space", but that
//    trigger question is a 1–5 Likert, not yes/no. Implemented as: the follow-up appears once the
//    Likert answer is 4 or 5 ("Somewhat agree"/"Strongly agree"). That threshold is a guess.
// 3. `rt_tool_satisfaction` ("tool_usage") rates only the tools the respondent ticked in
//    `prof_tools_used`, plus any rows they add and name in the table itself ("Other" opens one
//    such row), capped at MAX_RATED_TOOLS (3 Dec review). If they use no AI tools, the question is
//    skipped. For each tool it captures frequency of use (stored
//    under `rt_tool_satisfaction_frequency`, context only, not scored) and satisfaction (stored
//    under `rt_tool_satisfaction`, 1–5 or N/A). Neither is scored (11 Dec): like the rest of
//    AI Proficiency & Perceptions, it's context for reading the results.
// 4. `demo_location` is `open_text` in the source with a note "Open field or country/region
//    dropdown" — implemented as open text since that's the literal type given.
// 5. The "Supervisory Encouragement" category exists in the source but has zero questions
//    ("status": "pending" — not yet written). It is intentionally left out of
//    `SURVEY_CATEGORY_ORDER` so the form doesn't render an empty step; add it once questions exist.
// 6. `prof_tools_used` uses a placeholder tool list — swap for the client's own tools when
//    customising the survey. "Other" captures anything not listed: the respondent names those
//    tools in the rating table that follows, not in a text box here.

export type QuestionType = 'likert' | 'likert_multi' | 'tool_usage' | 'single_select' | 'multi_select' | 'open_text';

/** Most tools one respondent is asked to rate (3 Dec review). Also caps `prof_tools_used`. */
export const MAX_RATED_TOOLS = 10;

/** `prof_tools_used` answer for someone who doesn't use AI tools. Can't be combined with a tool. */
/** Plain tick in `prof_tools_used`: the respondent names these tools as rows in the rating table. */
export const OTHER_TOOL = 'Other';
export const NO_AI_TOOLS = "I don't use any AI tools";

/** Frequency scale, least to most often, so the right-hand end (5) is always the desirable one.
 * Each point is defined rather than left to interpretation (3 Dec review: "regularly" needed a
 * definition). DRAFT thresholds — confirm with the team. Used for the per-tool usage question and
 * for `lit_uses_genai`. */
export const FREQUENCY_LABELS = ['Never', 'Less than once a month', 'At least once a month', 'At least once a week', 'At least once a day'];

/** Dropdown options for the per-tool usage question: the frequency scale plus "Multiple times a
 * day". A dropdown, not a 1–5 scale, so it can take a sixth option. Context only, never scored. */
/** The per-tool dropdown goes one step further, so its daily option reads "About once a day" to
 * avoid overlapping with "Multiple times a day". */
export const TOOL_FREQUENCY_OPTIONS = [...FREQUENCY_LABELS.slice(0, -1), 'About once a day', 'Multiple times a day'];

export type SurveyCategoryId =
  | 'demographics'
  | 'aiProficiencyPerceptions'
  | 'organisationalMotivation'
  | 'managementPractices'
  | 'resourcesTeamwork';

export type AxisId = 'strategicContext' | 'workEnvironment';

/** Default axis for each scored category. A question can override it with `axis`. */
export const CATEGORY_AXIS: Partial<Record<SurveyCategoryId, AxisId>> = {
  organisationalMotivation: 'strategicContext',
  managementPractices: 'workEnvironment',
  resourcesTeamwork: 'workEnvironment',
};

export const SURVEY_CATEGORY_ORDER: SurveyCategoryId[] = [
  'demographics',
  'aiProficiencyPerceptions',
  'organisationalMotivation',
  'managementPractices',
  'resourcesTeamwork',
];

export const SURVEY_CATEGORY_LABELS: Record<SurveyCategoryId, string> = {
  demographics: 'Demographics',
  aiProficiencyPerceptions: 'AI Proficiency & Perceptions',
  organisationalMotivation: 'Organisational Motivation',
  managementPractices: 'Management Practices',
  resourcesTeamwork: 'Resources & Teamwork',
};

/** Agreement scale. Every statement is worded so that agreeing (5) is the desirable answer —
 * no reverse-worded items (3 Dec review). */
export const LIKERT_LABELS = ['Strongly Disagree', 'Somewhat Disagree', 'Neutral', 'Somewhat Agree', 'Strongly Agree'];

/** Stored answer for "I don't know". A string, so scoring (numbers only) excludes it, same as N/A. */
export const DONT_KNOW = 'dont_know';

/** A single answer: 1–5 for likert, null for Not Applicable, DONT_KNOW for "I don't know",
 * a string for single_select/open_text, a list of options for multi_select, or a per-item map for likert_multi / tool_usage
 * (tool→rating for satisfaction, tool→frequency label for `<id>_frequency`). */
export type AnswerValue = number | null | string | string[] | Record<string, number | string | null> | undefined;
export type SurveyAnswers = Record<string, AnswerValue>;

export interface SurveyQuestion {
  id: string;
  category: SurveyCategoryId;
  type: QuestionType;
  label: string;
  /** single_select / multi_select only */
  options?: string[];
  /** Groups related questions within one category screen (e.g. AI Proficiency vs AI Perceptions). */
  subgroup?: string;
  /** Whether this question feeds a category/axis average. False = shown for context only. */
  scored: boolean;
  /** likert/likert_multi only — Not Applicable is always offered and always excluded from scoring. */
  allowNotApplicable?: boolean;
  /** likert only — labels for points 1–5 when not the agreement scale (e.g. FREQUENCY_LABELS).
   * Point 5 must always be the desirable answer. */
  scale?: string[];
  /** likert only — also offer "I don't know", for organisation-level facts a respondent may not
   * be in a position to judge. Excluded from scoring, like N/A. */
  allowDontKnow?: boolean;
  /** Scores under this axis instead of the category's default (see file header, point 1). */
  axis?: AxisId;
  /** open_text follow-ups that only appear after a specific answer elsewhere in the category. */
  conditionalOn?: string;
  /** GUESS (see file header, point 2): Likert value on `conditionalOn` that reveals this question. */
  conditionalMinValue?: number;
  /** likert_multi only — placeholder rating targets. */
  multiItems?: string[];
  /** tool_usage only — take the rows from this multi_select question's answer (file header, point 3). */
  itemsFrom?: string;
  /** multi_select only — the most options a respondent can tick. */
  maxSelections?: number;
  /** multi_select only — an option that can't be combined with the others. */
  exclusiveOption?: string;
  /** single/multi select — help text shown under the "please specify" box once it's open. */
  otherHint?: string;
  /** likert only — optional free-text follow-ups shown under the question once it's answered.
   * Stored under their own ids; never scored. */
  followUps?: { id: string; label: string }[];
}

export const QUESTION_BANK: SurveyQuestion[] = [
  // ---------------- Demographics (not scored — used for cross-cuts only) ----------------
  { id: 'demo_role_level', category: 'demographics', type: 'single_select', scored: false, label: 'What is your role level?', options: ['Individual contributor', 'Team lead / supervisor', 'Middle management', 'Senior leadership / C-suite'] },
  { id: 'demo_department', category: 'demographics', type: 'single_select', scored: false, label: 'Which department or function do you work in?', options: ['HR', 'Finance', 'Operations', 'Technology / IT', 'Sales & Marketing', 'Legal & Compliance', 'Strategy', 'Other (please specify)'] },
  { id: 'demo_tenure', category: 'demographics', type: 'single_select', scored: false, label: 'How long have you been with the organisation?', options: ['Less than 1 year', '1–3 years', '3–5 years', '5–10 years', 'More than 10 years'] },
  { id: 'demo_location', category: 'demographics', type: 'open_text', scored: false, label: 'Where are you based?' },

  // ---------------- AI Proficiency & Perceptions (respondent profile — not scored) ----------------
  // Self-reported, so not scored: nobody is penalised for not using AI yet (3 Dec review). That
  // includes rt_tool_satisfaction, moved here from Resources & Teamwork (see its comment).
  // Used to slice and interpret the two axis scores, e.g. proficiency by department.
  // GUESS (see file header, point 6): placeholder tool list — customise per client.
  { id: 'prof_tools_used', category: 'aiProficiencyPerceptions', type: 'multi_select', scored: false, subgroup: 'AI Proficiency', exclusiveOption: NO_AI_TOOLS, label: 'Which AI tools do you use for work? Select all that apply.', options: ['ChatGPT', 'Microsoft Copilot', 'Claude', 'Google Gemini', OTHER_TOOL, NO_AI_TOOLS] },
  // Rows come from the tools ticked just above (see file header, point 3). Asked here, straight
  // after the tool list. It used to count towards Work Environment; since 11 Dec it isn't scored.
  { id: 'rt_tool_satisfaction', category: 'aiProficiencyPerceptions', type: 'tool_usage', scored: false, allowNotApplicable: true, itemsFrom: 'prof_tools_used', label: 'For each AI tool you said you use, how often do you use it, and how satisfied are you with it?' },
  { id: 'lit_uses_genai', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, subgroup: 'AI Proficiency', scale: FREQUENCY_LABELS, label: 'How often do you use AI tools (above) to complete tasks at work?' },
  { id: 'lit_prompting', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Proficiency', label: 'I can write effective prompts and provide the right context to get useful outputs from AI tools' },
  { id: 'lit_tool_fit', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Proficiency', label: 'I can assess whether an AI tool is appropriate for a given task before using it' },
  { id: 'lit_seeks_tools', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Proficiency', label: 'I actively seek out new AI tools or features relevant to my work' },
  { id: 'perc_job_concern', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'I feel secure about how AI will affect my job or role' },
  { id: 'perc_keep_up_skills', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'I have the skills needed to keep up with AI developments in my field' },
  { id: 'perc_effectiveness_belief', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'I believe AI will make my work more effective, rather than replace it' },
  { id: 'perc_routine_tasks', category: 'aiProficiencyPerceptions', type: 'likert', scored: false, allowNotApplicable: true, subgroup: 'AI Perceptions', label: 'I see potential for AI to partly or fully automate parts of my work' },

  // ---------------- Organisational Motivation (→ Strategic Context axis) ----------------
  { id: 'om_primary_goal', category: 'organisationalMotivation', type: 'single_select', scored: false, label: 'In your view, what is the primary goal of AI in your organisation?', options: ['Improving individual productivity', 'Improving process efficiency', 'Enhancing customer experience', 'Developing new products or services', 'All of the above', "I don't know"] },
  { id: 'om_manager_communication', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: "My direct supervisor clearly communicates the AI vision to my team and I" },
  { id: 'om_vision_shared', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: "I understand the organisation's AI vision and how it applies to my work" },
  { id: 'om_priorities_communicated', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, label: "I understand how AI contributes to my organisation's business priorities" },
  { id: 'om_measurable_goals', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I know how success is measured for AI goals' },
  { id: 'om_risk_management', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: "I know the rules for using AI tools that haven't been officially approved" },
  // Added after the 2 Dec review with Edoardo (goals, budget, tools, data, data governance).
  // Draft wording — tools / data / data-governance items pending Yuji's review.
  { id: 'om_ai_budgeting', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: "I understand how AI is included in my organisation's budgeting and planning" },
  { id: 'om_tool_clarity', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I know which AI tools I am expected to use in my work' },
  { id: 'om_data_availability', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I can access the data I need to use AI tools in my work',
    followUps: [
      { id: 'om_data_sources', label: 'Where does the data you use with AI come from (e.g. which systems or teams)?' },
      { id: 'om_data_obstacles', label: 'What, if anything, gets in the way of accessing the data you need?' },
    ] },
  { id: 'om_data_governance', category: 'organisationalMotivation', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'It is clear who is responsible for data in my organisation, and which data can be used with AI' },

  // ---------------- Management Practices (→ Work Environment axis; the two governance items → Strategic Context) ----------------
  { id: 'mp_communication_flow', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, label: 'I can easily share information and ideas with colleagues across the organisation' },
  { id: 'mp_experimentation_space', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I have access to a dedicated space or programme for experimenting with AI ideas (e.g. innovation challenges, sandboxes, pilot programmes)' },
  { id: 'mp_experimentation_describe', category: 'managementPractices', type: 'open_text', scored: false, conditionalOn: 'mp_experimentation_space', conditionalMinValue: 4, label: 'If yes, please describe the initiative' },
  { id: 'mp_risk_balance', category: 'managementPractices', type: 'likert', scored: true, axis: 'strategicContext', allowNotApplicable: true, allowDontKnow: true, label: 'I feel encouraged to try AI tools, and I know the limits on how to use them' },
  { id: 'mp_governance_recognition', category: 'managementPractices', type: 'likert', scored: true, axis: 'strategicContext', allowNotApplicable: true, allowDontKnow: true, label: 'I believe my AI and innovation contributions would be recognised and rewarded fairly and transparently' },
  { id: 'mp_networks', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I am connected to internal or external networks that help me learn about and use AI' },
  { id: 'mp_approval_speed', category: 'managementPractices', type: 'likert', scored: true, allowNotApplicable: true, label: 'When I want to try a new approach or AI tool, I get a clear and timely decision' },

  // ---------------- Resources & Teamwork (→ Work Environment axis) ----------------
  { id: 'rt_time', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I have enough time to explore and develop new ideas' },
  { id: 'rt_right_people', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I believe my organisation has people with the right skills to support AI adoption', followUps: [{ id: 'rt_right_people_why', label: 'Why did you give this rating?' }] },
  { id: 'rt_budget', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, allowDontKnow: true, label: 'I can access budget or resources for AI initiatives when I need them' },
  { id: 'rt_upskilling_opportunities', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I have ongoing opportunities to apply AI skills in my work' },
  { id: 'rt_upskilling_quality', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I have received or have access to AI training that is effective, relevant to my role, and hands-on' },
  { id: 'rt_team_diversity', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Teams are set up to maximise diversity in terms of competencies, experiences, and knowledge' },
  { id: 'rt_trust', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I feel safe sharing ideas openly with my team' },
  { id: 'rt_trust_management', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'I feel safe sharing ideas openly with management' },
  { id: 'rt_team_idea_generation', category: 'resourcesTeamwork', type: 'likert', scored: true, allowNotApplicable: true, label: 'Teams are effective at generating and developing new ideas together' },
];


/** Rows for a tool_usage question: the tools ticked in its `itemsFrom` question, with
 * "Other (please specify)" replaced by each tool the respondent typed (comma-separated), capped
 * at MAX_RATED_TOOLS rows in total. */
/** The named tools ticked in the `itemsFrom` question ("Other" and "no tools" excluded). */
export function baseToolItems(q: SurveyQuestion, answers: SurveyAnswers): string[] {
  if (!q.itemsFrom) return q.multiItems ?? [];
  const picked = answers[q.itemsFrom];
  if (!Array.isArray(picked)) return [];
  return picked.filter((t) => t !== NO_AI_TOOLS && t !== OTHER_TOOL).slice(0, MAX_RATED_TOOLS);
}

/** Whether "Other" was ticked in the `itemsFrom` question, so at least one tool must be named. */
export function otherToolTicked(q: SurveyQuestion, answers: SurveyAnswers): boolean {
  const picked = q.itemsFrom ? answers[q.itemsFrom] : undefined;
  return Array.isArray(picked) && picked.includes(OTHER_TOOL);
}

/** Whether the tool table is shown at all: any tool ticked, "Other" included. */
export function usesAnyTool(q: SurveyQuestion, answers: SurveyAnswers): boolean {
  return baseToolItems(q, answers).length > 0 || otherToolTicked(q, answers);
}

/** Rows the respondent added with "Add another tool": row id → tool name as typed (may be blank). */
export function extraToolRows(q: SurveyQuestion, answers: SurveyAnswers): Record<string, string> {
  const v = answers[`${q.id}_extra`];
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string>) : {};
}

/** Every tool to rate: the ticked ones, then any named added rows, capped at MAX_RATED_TOOLS.
 * Empty when no tools were ticked (e.g. "I don't use any AI tools"), which hides the question. */
export function toolUsageItems(q: SurveyQuestion, answers: SurveyAnswers): string[] {
  if (!usesAnyTool(q, answers)) return [];
  const base = baseToolItems(q, answers);
  const extras = Object.values(extraToolRows(q, answers)).map((n) => n.trim()).filter(Boolean);
  return [...new Set([...base, ...extras])].slice(0, MAX_RATED_TOOLS);
}

const isBlank = (v: AnswerValue) => typeof v !== 'string' || v.trim() === '';

/**
 * Every answer still missing among `questions` (the ones currently shown), as the ids to highlight:
 * a question id, or a follow-up id. All questions are required, including demographics. Tools
 * behind "Other" in `prof_tools_used` are named as rows of the rating table, which requires them.
 * N/A and "I don't know" count as answers.
 */
export function missingAnswers(questions: SurveyQuestion[], answers: SurveyAnswers): string[] {
  const missing: string[] = [];
  for (const q of questions) {
    const v = answers[q.id];
    switch (q.type) {
      case 'likert':
        if (v === undefined) missing.push(q.id);
        else q.followUps?.forEach((f) => isBlank(answers[f.id]) && missing.push(f.id));
        break;
      case 'single_select':
        if (isBlank(v) || (/please specify/i.test(v as string) && isBlank(answers[`${q.id}_other`]))) missing.push(q.id);
        break;
      case 'multi_select':
        if (!Array.isArray(v) || v.length === 0) missing.push(q.id);
        break;
      case 'open_text':
        if (isBlank(v)) missing.push(q.id);
        break;
      case 'tool_usage': {
        const freq = (answers[`${q.id}_frequency`] ?? {}) as Record<string, unknown>;
        const sat = (v ?? {}) as Record<string, unknown>;
        // An added row needs a name that isn't already in the table.
        const seen = new Set(baseToolItems(q, answers).map((t) => t.toLowerCase()));
        const extraNames = Object.values(extraToolRows(q, answers));
        // "Other" ticked: at least one tool has to be named in the table.
        const otherUnnamed = otherToolTicked(q, answers) && !extraNames.some((n) => n.trim());
        const badExtra = otherUnnamed || extraNames.some((n) => {
          const key = n.trim().toLowerCase();
          if (!key || seen.has(key)) return true;
          seen.add(key);
          return false;
        });
        if (badExtra || toolUsageItems(q, answers).some((t) => freq[t] === undefined || sat[t] === undefined)) missing.push(q.id);
        break;
      }
      case 'likert_multi': {
        const rated = (v ?? {}) as Record<string, unknown>;
        if ((q.multiItems ?? []).some((item) => rated[item] === undefined)) missing.push(q.id);
        break;
      }
    }
  }
  return missing;
}

/** The axis a scored question counts towards, or undefined if it isn't on an axis. */
export const axisOf = (q: SurveyQuestion): AxisId | undefined => (q.scored ? q.axis ?? CATEGORY_AXIS[q.category] : undefined);

export const questionsForCategory = (category: SurveyCategoryId): SurveyQuestion[] =>
  QUESTION_BANK.filter((q) => q.category === category);
