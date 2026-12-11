import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
  SURVEY_CATEGORY_ORDER,
  SURVEY_CATEGORY_LABELS,
  QUESTION_BANK,
  questionsForCategory,
  SurveyAnswers,
  SurveyQuestion,
  TOOL_FREQUENCY_OPTIONS,
  toolUsageItems,
  baseToolItems,
  otherToolTicked,
  usesAnyTool,
  extraToolRows,
  MAX_RATED_TOOLS,
  missingAnswers,
} from '../../data/innovationReadinessQuestions';
import { ProgressBar } from './ProgressBar';
import { LikertTable, LikertMultiQuestion, ToolUsageQuestion, SingleSelectQuestion, MultiSelectQuestion, OpenTextQuestion, AnswerValue, LikertTableRow } from './QuestionInputs';

/** Groups consecutive Likert questions into one run, so they can render as a single table with
 * the 1–5 scale labels shown once, instead of one card (and one set of labels) per question. */
type RenderGroup = { kind: 'likert-group'; questions: SurveyQuestion[] } | { kind: 'single'; question: SurveyQuestion };

function groupQuestions(questions: SurveyQuestion[]): RenderGroup[] {
  const groups: RenderGroup[] = [];
  for (const q of questions) {
    const last = groups[groups.length - 1];
    // Only questions on the same scale share a table, since the header shows the scale labels.
    if (q.type === 'likert' && last?.kind === 'likert-group' && last.questions[0].scale === q.scale) {
      last.questions.push(q);
    } else if (q.type === 'likert') {
      groups.push({ kind: 'likert-group', questions: [q] });
    } else {
      groups.push({ kind: 'single', question: q });
    }
  }
  return groups;
}

/** Drops ratings for tools the respondent later unticked or removed, so they aren't scored. */
function pruneUntickedTools(answers: SurveyAnswers): SurveyAnswers {
  const pruned = { ...answers };
  for (const q of QUESTION_BANK) {
    if (q.type !== 'tool_usage' || !q.itemsFrom) continue;
    const keep = new Set(toolUsageItems(q, answers));
    // With no tools ticked the question was skipped, so rows added to it go too.
    if (!usesAnyTool(q, answers)) delete pruned[`${q.id}_extra`];
    for (const id of [q.id, `${q.id}_frequency`]) {
      const v = pruned[id];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        pruned[id] = Object.fromEntries(Object.entries(v).filter(([tool]) => keep.has(tool)));
      }
    }
  }
  return pruned;
}

const ACCENT = '#2B4C7E';
const DARK = '#1E3A5F';
const PALE_BORDER = '#C7D3E8';

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

interface SurveyFormProps {
  /** Pre-fills the form (e.g. from a demo persona) — still fully editable before submit. */
  initialAnswers?: SurveyAnswers;
  /** When set, shows a small banner noting the form was pre-filled from this persona. */
  demoLabel?: string;
  onSubmit: (answers: SurveyAnswers) => void;
}

/**
 * Captures input state for every category in `SURVEY_CATEGORY_ORDER`. Not wired to real scoring —
 * submitting hands the raw answers up to the parent. For a plain walkthrough that's a placeholder
 * confirmation; for a demo persona (`initialAnswers` set) the parent computes results from
 * whatever ends up in the form and shows the dashboard (see InnovationReadinessAssessment).
 */
export const SurveyForm: React.FC<SurveyFormProps> = ({ initialAnswers, demoLabel, onSubmit }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<SurveyAnswers>(() => initialAnswers ?? {});
  /** Turns on once the respondent tries to move on with questions unanswered on this step. */
  const [showMissing, setShowMissing] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const categoryId = SURVEY_CATEGORY_ORDER[stepIndex];
  const questions = questionsForCategory(categoryId).filter((q) => {
    // A tool-usage question with no tools to rate (none ticked earlier) is skipped.
    if (q.type === 'tool_usage' && !usesAnyTool(q, answers)) return false;
    if (!q.conditionalOn) return true;
    const triggerValue = answers[q.conditionalOn];
    return typeof triggerValue === 'number' && triggerValue >= (q.conditionalMinValue ?? 4);
  });
  const isLastStep = stepIndex === SURVEY_CATEGORY_ORDER.length - 1;
  const renderGroups = groupQuestions(questions);
  const missing = missingAnswers(questions, answers);
  const missingSet = new Set(showMissing ? missing : []);

  const setAnswer = (id: string, value: AnswerValue) => setAnswers((prev) => ({ ...prev, [id]: value }));

  const scrollToTopOfQuestions = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const goNext = () => {
    // Every question is required: stop here, highlight what's missing and scroll to the first one.
    if (missing.length > 0) {
      setShowMissing(true);
      formRef.current?.querySelector(`[data-qid="${missing[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setShowMissing(false);
    if (isLastStep) {
      onSubmit(pruneUntickedTools(answers));
    } else {
      setStepIndex((i) => i + 1);
      scrollToTopOfQuestions();
    }
  };

  const goBack = () => {
    if (stepIndex === 0) return;
    setShowMissing(false);
    setStepIndex((i) => i - 1);
    scrollToTopOfQuestions();
  };

  return (
    <div ref={formRef} className="rounded-2xl p-6 sm:p-8" style={{ backgroundColor: '#F7FAFC', border: '1px solid #E2E8F0' }}>
      {demoLabel && (
        <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold mb-5" style={{ backgroundColor: hexA(ACCENT, 0.1), border: `1.5px solid ${ACCENT}`, color: DARK }}>
          <Sparkles size={13} style={{ color: ACCENT }} />
          Pre-filled from: {demoLabel} &mdash; edit any answer before submitting
        </div>
      )}
      <div ref={topRef} style={{ scrollMarginTop: 96 }} />
      <ProgressBar stepIndex={stepIndex} totalSteps={SURVEY_CATEGORY_ORDER.length} stepLabel={SURVEY_CATEGORY_LABELS[categoryId]} />

      <div className="space-y-6">
        {renderGroups.map((group) => {
          if (group.kind === 'likert-group') {
            const rows: LikertTableRow[] = group.questions.map((q) => ({
              id: q.id,
              label: q.label,
              value: answers[q.id],
              allowNotApplicable: q.allowNotApplicable,
              allowDontKnow: q.allowDontKnow,
              followUps: q.followUps?.map((f) => ({ ...f, value: answers[f.id], invalid: missingSet.has(f.id) })),
              invalid: missingSet.has(q.id),
            }));
            return <LikertTable key={group.questions[0].id} rows={rows} labels={group.questions[0].scale} onChange={setAnswer} />;
          }

          const q = group.question;
          if (q.type === 'tool_usage') {
            return (
              <ToolUsageQuestion
                key={q.id}
                id={q.id}
                invalid={missingSet.has(q.id)}
                label={q.label}
                tools={baseToolItems(q, answers)}
                extraRows={extraToolRows(q, answers)}
                otherTicked={otherToolTicked(q, answers)}
                maxRows={MAX_RATED_TOOLS}
                onExtraRowsChange={(v) => setAnswer(`${q.id}_extra`, v)}
                frequencyOptions={TOOL_FREQUENCY_OPTIONS}
                frequency={answers[`${q.id}_frequency`]}
                satisfaction={answers[q.id]}
                onFrequencyChange={(v) => setAnswer(`${q.id}_frequency`, v)}
                onSatisfactionChange={(v) => setAnswer(q.id, v)}
              />
            );
          }
          if (q.type === 'likert_multi') {
            return (
              <LikertMultiQuestion
                key={q.id}
                id={q.id}
                invalid={missingSet.has(q.id)}
                label={q.label}
                items={q.multiItems ?? []}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
              />
            );
          }
          if (q.type === 'single_select') {
            return (
              <SingleSelectQuestion
                key={q.id}
                id={q.id}
                invalid={missingSet.has(q.id)}
                label={q.label}
                options={q.options ?? []}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
                otherValue={answers[`${q.id}_other`]}
                onOtherChange={(v) => setAnswer(`${q.id}_other`, v)}
              />
            );
          }
          if (q.type === 'multi_select') {
            return (
              <MultiSelectQuestion
                key={q.id}
                id={q.id}
                invalid={missingSet.has(q.id)}
                label={q.label}
                options={q.options ?? []}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
                otherValue={answers[`${q.id}_other`]}
                onOtherChange={(v) => setAnswer(`${q.id}_other`, v)}
                maxSelections={q.maxSelections}
                exclusiveOption={q.exclusiveOption}
                otherHint={q.otherHint}
              />
            );
          }
          return <OpenTextQuestion key={q.id} id={q.id} invalid={missingSet.has(q.id)} label={q.label} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} />;
        })}
      </div>

      {showMissing && missing.length > 0 && (
        <p className="text-[13px] font-semibold mt-6 text-right" style={{ color: '#C53030' }}>
          {missing.length === 1 ? '1 answer is' : `${missing.length} answers are`} still needed on this page &mdash; highlighted above.
        </p>
      )}
      <div className="flex items-center justify-between mt-7 pt-5" style={{ borderTop: '1px solid #E2E8F0' }}>
        <button
          type="button"
          onClick={goBack}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold px-4 py-2.5 rounded-full transition-colors disabled:opacity-0"
          style={{ color: DARK, border: `1px solid ${PALE_BORDER}` }}
        >
          <ChevronLeft size={16} /> Back
        </button>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-white px-5 py-2.5 rounded-full transition-transform hover:-translate-y-0.5"
          style={{ backgroundColor: DARK }}
        >
          {isLastStep ? (
            <>
              Submit <CheckCircle2 size={16} />
            </>
          ) : (
            <>
              Next <ChevronRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
