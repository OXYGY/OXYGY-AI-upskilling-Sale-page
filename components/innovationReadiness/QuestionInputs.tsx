import React from 'react';
import { Check } from 'lucide-react';
import { LIKERT_LABELS, AnswerValue, DONT_KNOW } from '../../data/innovationReadinessQuestions';

/** Colour for unanswered-question highlights. */
const ERROR = '#C53030';

const ACCENT = '#2B4C7E';
const DARK = '#1E3A5F';
const PALE_BORDER = '#C7D3E8';

export type { AnswerValue };

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** Shown under anything the respondent still has to answer before moving on. */
const RequiredNote: React.FC<{ text?: string }> = ({ text = 'Please answer this question.' }) => (
  <p className="text-[12px] font-semibold mt-2" style={{ color: ERROR }}>{text}</p>
);

interface QuestionCardProps {
  id: string;
  label: string;
  /** Highlights the card because the question still needs an answer. */
  invalid?: boolean;
  invalidText?: string;
  children: React.ReactNode;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ id, label, invalid, invalidText, children }) => (
  <div
    data-qid={id}
    className="rounded-xl p-4 sm:p-5"
    style={{ backgroundColor: '#FFFFFF', border: invalid ? `1.5px solid ${ERROR}` : '1px solid #E2E8F0', scrollMarginTop: 96 }}
  >
    <p className="text-[14.5px] font-semibold text-[#1A202C] leading-[1.5] mb-4">{label}</p>
    {children}
    {invalid && <RequiredNote text={invalidText} />}
  </div>
);

export interface LikertTableRow {
  id: string;
  label: string;
  value: AnswerValue;
  allowNotApplicable?: boolean;
  allowDontKnow?: boolean;
  /** Free-text follow-ups shown under the row once it has been answered. Required, like the row. */
  followUps?: { id: string; label: string; value: AnswerValue; invalid?: boolean }[];
  /** Highlights the row because it still needs an answer. */
  invalid?: boolean;
}

interface LikertTableProps {
  rows: LikertTableRow[];
  /** Labels for points 1–5. Defaults to the agreement scale. */
  labels?: string[];
  onChange: (id: string, value: AnswerValue) => void;
}

/** A block of Likert questions rendered as one table: the 1–5 scale labels (and "N/A") appear
 * once in the header instead of repeating under every question. */
export const LikertTable: React.FC<LikertTableProps> = ({ rows, labels = LIKERT_LABELS, onChange }) => {
  const showNA = rows.some((r) => r.allowNotApplicable);
  const showDK = rows.some((r) => r.allowDontKnow);

  /** Shared style for the N/A and "I don't know" round buttons. */
  const optionButton = (row: LikertTableRow, value: AnswerValue, ariaLabel: string, content: React.ReactNode, active: boolean) => (
    <button
      type="button"
      onClick={() => onChange(row.id, value)}
      aria-label={`${row.label}: ${ariaLabel}`}
      className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-[12px] font-bold transition-all"
      style={{
        backgroundColor: active ? ACCENT : '#F7FAFC',
        border: active ? `1.5px solid ${ACCENT}` : '1px solid #E2E8F0',
        color: active ? '#FFFFFF' : '#A0AEC0',
      }}
    >
      {content}
    </button>
  );

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse" style={{ minWidth: 840 + (showNA ? 120 : 0) + (showDK ? 100 : 0) }}>
          <thead>
            <tr style={{ backgroundColor: '#F7FAFC' }}>
              <th className="text-left px-5 py-5" />
              {labels.map((l) => (
                <th key={l} className="px-2 py-5 text-center align-bottom" style={{ width: 128 }}>
                  <span className="block text-[15px] font-semibold text-[#4A5568] leading-[1.35]">{l}</span>
                </th>
              ))}
              {showNA && (
                <th className="px-2 py-5 text-center align-bottom" style={{ width: 78 }}>
                  <span className="block text-[14px] font-bold uppercase text-[#A0AEC0]">N/A</span>
                </th>
              )}
              {showDK && (
                <th className="px-2 py-5 text-center align-bottom" style={{ width: 96 }}>
                  <span className="block text-[13px] font-semibold text-[#A0AEC0] leading-[1.35]">I don&rsquo;t know</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <React.Fragment key={row.id}>
              <tr data-qid={row.id} style={{ backgroundColor: row.invalid ? 'rgba(197,48,48,0.06)' : i % 2 === 1 ? '#EDF2F7' : 'transparent', scrollMarginTop: 96 }}>
                <td className="px-5 py-7 align-middle max-w-[280px] sm:max-w-[360px]" style={{ borderLeft: row.invalid ? `3px solid ${ERROR}` : '3px solid transparent' }}>
                  <span className="text-[14px] font-semibold text-[#2D3748] leading-[1.45]">{row.label}</span>
                  {row.invalid && <RequiredNote />}
                </td>
                {[1, 2, 3, 4, 5].map((score) => {
                  const active = row.value === score;
                  return (
                    <td key={score} className="text-center align-middle">
                      <button
                        type="button"
                        onClick={() => onChange(row.id, score)}
                        aria-label={`${row.label}: ${labels[score - 1]}`}
                        className="w-10 h-10 rounded-full mx-auto flex items-center justify-center text-[14px] font-bold transition-all"
                        style={{
                          backgroundColor: active ? ACCENT : '#F7FAFC',
                          border: active ? `1.5px solid ${ACCENT}` : '1px solid #E2E8F0',
                          color: active ? '#FFFFFF' : '#A0AEC0',
                        }}
                      >
                        {score}
                      </button>
                    </td>
                  );
                })}
                {showNA && (
                  <td className="text-center align-middle">
                    {row.allowNotApplicable && optionButton(row, null, 'Not Applicable', <>&ndash;</>, row.value === null)}
                  </td>
                )}
                {showDK && (
                  <td className="text-center align-middle">
                    {row.allowDontKnow && optionButton(row, DONT_KNOW, "I don't know", '?', row.value === DONT_KNOW)}
                  </td>
                )}
              </tr>
              {row.followUps && row.value !== undefined && (
                <tr style={{ backgroundColor: i % 2 === 1 ? '#EDF2F7' : 'transparent' }}>
                  <td colSpan={1 + labels.length + (showNA ? 1 : 0) + (showDK ? 1 : 0)} className="px-5 pb-6">
                    <div className="space-y-3 pl-4" style={{ borderLeft: `3px solid ${PALE_BORDER}` }}>
                      {row.followUps.map((f) => (
                        <label key={f.id} data-qid={f.id} className="block" style={{ scrollMarginTop: 96 }}>
                          <span className="block text-[13px] font-semibold text-[#4A5568] mb-1.5">{f.label}</span>
                          <textarea
                            value={typeof f.value === 'string' ? f.value : ''}
                            onChange={(e) => onChange(f.id, e.target.value)}
                            rows={2}
                            className="w-full max-w-[720px] rounded-lg px-3 py-2 text-[13px] text-[#2D3748] focus:outline-none resize-y"
                            style={{ border: `1.5px solid ${f.invalid ? ERROR : PALE_BORDER}`, backgroundColor: '#FFFFFF' }}
                            onFocus={(e) => (e.currentTarget.style.borderColor = ACCENT)}
                            onBlur={(e) => (e.currentTarget.style.borderColor = f.invalid ? ERROR : PALE_BORDER)}
                          />
                          {f.invalid && <RequiredNote />}
                        </label>
                      ))}
                    </div>
                  </td>
                </tr>
              )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface LikertMultiQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  items: string[];
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

/** One Likert row per item (e.g. one per AI tool), rolled up into a single tool→rating map answer. */
export const LikertMultiQuestion: React.FC<LikertMultiQuestionProps> = ({ id, label, invalid, items, value, onChange }) => {
  const record = value && typeof value === 'object' ? (value as Record<string, number | null>) : {};
  const rows: LikertTableRow[] = items.map((item) => ({ id: item, label: item, value: record[item] ?? undefined, allowNotApplicable: true }));
  const setItem = (item: string, v: AnswerValue) => onChange({ ...record, [item]: typeof v === 'number' ? v : null });

  return (
    <QuestionCard id={id} label={label} invalid={invalid} invalidText="Please rate every item.">
      <LikertTable rows={rows} onChange={setItem} />
    </QuestionCard>
  );
};

const SATISFACTION_LABELS = ['Very dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very satisfied'];

/** Styles for the satisfaction slider. Until it's answered the handle is hidden, so a blank
 * slider never looks like a choice has been made. */
const SLIDER_CSS = `
.sat-slider{-webkit-appearance:none;appearance:none;width:100%;height:24px;background:transparent;cursor:pointer;margin:0}
.sat-slider:disabled{cursor:not-allowed}
.sat-slider::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:#E2E8F0}
.sat-slider::-moz-range-track{height:6px;border-radius:3px;background:#E2E8F0}
.sat-slider::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:${ACCENT};border:3px solid #fff;box-shadow:0 0 0 1.5px ${ACCENT};margin-top:-7px}
.sat-slider::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:${ACCENT};border:3px solid #fff;box-shadow:0 0 0 1.5px ${ACCENT}}
.sat-slider[data-unset="true"]::-webkit-slider-thumb{opacity:0}
.sat-slider[data-unset="true"]::-moz-range-thumb{opacity:0}
.sat-slider:focus-visible{outline:2px solid ${ACCENT};outline-offset:4px;border-radius:4px}
`;

interface SatisfactionSliderProps {
  tool: string;
  value: number | null | undefined;
  disabled?: boolean;
  onChange: (v: number) => void;
}

/** A 1–5 satisfaction slider. Clicking or dragging anywhere on it answers, including on the
 * middle point (which a plain range input wouldn't report as a change when unanswered). */
const SatisfactionSlider: React.FC<SatisfactionSliderProps> = ({ tool, value, disabled, onChange }) => {
  const answered = typeof value === 'number';
  const commit = (el: HTMLInputElement) => onChange(Number(el.value));
  return (
    <div className="w-[150px]" style={{ opacity: disabled ? 0.4 : 1 }}>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={answered ? value : 3}
        disabled={disabled}
        data-unset={!answered}
        aria-label={`${tool}: satisfaction`}
        aria-valuetext={answered ? `${value} – ${SATISFACTION_LABELS[value - 1]}` : 'Not answered'}
        className="sat-slider"
        onChange={(e) => commit(e.currentTarget)}
        onPointerUp={(e) => commit(e.currentTarget)}
        onKeyUp={(e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' ', 'Enter'].includes(e.key)) commit(e.currentTarget);
        }}
      />
      <div className="flex justify-between px-[7px] text-[11px] font-semibold" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} style={{ color: answered && value === n ? DARK : '#A0AEC0' }}>{n}</span>
        ))}
      </div>
    </div>
  );
};

interface ToolUsageQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  tools: string[];
  frequencyOptions: string[];
  /** tool → frequency label (context only) */
  frequency: AnswerValue;
  /** tool → 1–5 satisfaction, or null for N/A (scored) */
  satisfaction: AnswerValue;
  onFrequencyChange: (value: AnswerValue) => void;
  onSatisfactionChange: (value: AnswerValue) => void;
}

/** One row per AI tool: how often it's used, and how satisfied the respondent is with it.
 * Choosing "Never" sets satisfaction to N/A, since there's nothing to rate. */
export const ToolUsageQuestion: React.FC<ToolUsageQuestionProps> = ({ id, label, invalid, tools, frequencyOptions, frequency, satisfaction, onFrequencyChange, onSatisfactionChange }) => {
  const freq = frequency && typeof frequency === 'object' ? (frequency as Record<string, string>) : {};
  const sat = satisfaction && typeof satisfaction === 'object' ? (satisfaction as Record<string, number | null>) : {};
  const neverLabel = frequencyOptions[0];

  const setFreq = (tool: string, f: string) => {
    onFrequencyChange({ ...freq, [tool]: f });
    if (f === neverLabel) onSatisfactionChange({ ...sat, [tool]: null });
  };
  const setSat = (tool: string, v: number | null) => onSatisfactionChange({ ...sat, [tool]: v });

  const pill = (active: boolean, disabled = false): React.CSSProperties => ({
    backgroundColor: active ? ACCENT : '#F7FAFC',
    border: active ? `1.5px solid ${ACCENT}` : '1px solid #E2E8F0',
    color: active ? '#FFFFFF' : '#718096',
    opacity: disabled ? 0.4 : 1,
  });

  return (
    <QuestionCard id={id} label={label} invalid={invalid} invalidText="Please answer both columns for every tool.">
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
        <div className="overflow-x-auto">
          {/* Frequency options sit once in the header as columns (like the Likert tables), so each
              row is just a circle per option. Satisfaction is a compact 1–5 slider in one column. */}
          <style>{SLIDER_CSS}</style>
          <table className="w-full border-collapse" style={{ minWidth: 960 }}>
            <thead>
              <tr style={{ backgroundColor: '#F7FAFC' }}>
                <th rowSpan={2} className="text-left px-4 pt-4 pb-3 align-bottom text-[13px] font-semibold text-[#4A5568]">Tool</th>
                <th colSpan={frequencyOptions.length} className="px-2 pt-4 pb-1 text-center text-[13px] font-semibold text-[#4A5568]">How often do you use it?</th>
                <th rowSpan={2} className="text-left px-4 pt-4 pb-3 align-bottom text-[13px] font-semibold text-[#4A5568]" style={{ borderLeft: '1px solid #E2E8F0' }}>
                  How satisfied are you with it?
                  <span className="block text-[11px] font-normal text-[#A0AEC0]">Slide from 1 = very dissatisfied to 5 = very satisfied</span>
                </th>
              </tr>
              <tr style={{ backgroundColor: '#F7FAFC' }}>
                {frequencyOptions.map((f) => (
                  <th key={f} className="px-2 pt-1 pb-3 text-center align-bottom" style={{ width: 104 }}>
                    <span className="block text-[12.5px] font-semibold text-[#4A5568] leading-[1.3]">{f}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tools.map((tool, i) => {
                const never = freq[tool] === neverLabel;
                return (
                  <tr key={tool} style={{ backgroundColor: i % 2 === 1 ? '#EDF2F7' : 'transparent' }}>
                    <td className="px-4 py-4 text-[14px] font-semibold text-[#2D3748] whitespace-nowrap">{tool}</td>
                    {frequencyOptions.map((f) => {
                      const active = freq[tool] === f;
                      return (
                        <td key={f} className="text-center align-middle">
                          <button
                            type="button"
                            onClick={() => setFreq(tool, f)}
                            aria-label={`${tool}: used ${f}`}
                            aria-pressed={active}
                            className="w-9 h-9 rounded-full mx-auto flex items-center justify-center transition-all"
                            style={pill(active)}
                          >
                            {active && <Check size={15} strokeWidth={3} />}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-4 py-4" style={{ borderLeft: '1px solid #E2E8F0' }}>
                      <div className="flex items-center gap-3">
                        <SatisfactionSlider tool={tool} value={sat[tool]} disabled={never} onChange={(v) => setSat(tool, v)} />
                        <button type="button" onClick={() => setSat(tool, null)} aria-label={`${tool}: satisfaction not applicable`} aria-pressed={sat[tool] === null} className="h-8 px-2.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-all" style={pill(sat[tool] === null)}>
                          N/A
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </QuestionCard>
  );
};

const isPleaseSpecify = (option: string) => /please specify/i.test(option);

/** Answer pill for single/multi select: a selected option is filled dark with a tick, so it reads
 * as chosen at a glance (a faint tint alone was too easy to miss). */
const ChoicePill: React.FC<{ option: string; active: boolean; disabled?: boolean; onClick: () => void }> = ({ option, active, disabled, onClick }) => (
  <button
    type="button"
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-all disabled:cursor-not-allowed"
    style={{
      backgroundColor: active ? DARK : '#F7FAFC',
      border: active ? `1.5px solid ${DARK}` : `1px solid ${PALE_BORDER}`,
      color: active ? '#FFFFFF' : '#4A5568',
      opacity: disabled ? 0.45 : 1,
    }}
  >
    {active && <Check size={14} strokeWidth={3} />}
    {option}
  </button>
);

interface SingleSelectQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  options: string[];
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  /** Free-text value for whichever option asks the respondent to specify — a separate answer, not
   * a replacement for the selected option itself. */
  otherValue?: AnswerValue;
  onOtherChange?: (value: AnswerValue) => void;
}

export const SingleSelectQuestion: React.FC<SingleSelectQuestionProps> = ({ id, label, invalid, options, value, onChange, otherValue, onOtherChange }) => {
  const selectedNeedsSpecify = typeof value === 'string' && isPleaseSpecify(value);
  return (
    <QuestionCard id={id} label={label} invalid={invalid} invalidText={selectedNeedsSpecify ? 'Please specify your answer.' : undefined}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <ChoicePill key={option} option={option} active={value === option} onClick={() => onChange(option)} />
        ))}
      </div>
      {selectedNeedsSpecify && onOtherChange && (
        <input
          type="text"
          value={typeof otherValue === 'string' ? otherValue : ''}
          onChange={(e) => onOtherChange(e.target.value)}
          placeholder="Please specify..."
          autoFocus
          className="w-full mt-3 rounded-lg px-3 py-2 text-[13px] text-[#2D3748] focus:outline-none"
          style={{ border: `1.5px solid ${PALE_BORDER}`, backgroundColor: '#F7FAFC' }}
          onFocus={(e) => (e.currentTarget.style.borderColor = ACCENT)}
          onBlur={(e) => (e.currentTarget.style.borderColor = PALE_BORDER)}
        />
      )}
    </QuestionCard>
  );
};

interface MultiSelectQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  options: string[];
  /** The selected options, in the order they appear in `options`. */
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  /** Free-text value for the "please specify" option, stored as a separate answer. */
  otherValue?: AnswerValue;
  onOtherChange?: (value: AnswerValue) => void;
  /** Once this many are selected, the remaining options are disabled. */
  maxSelections?: number;
  /** An option that can't be combined with the others (e.g. "I don't use any AI tools"). */
  exclusiveOption?: string;
  /** Help text under the "please specify" box, shown only once that box is open. */
  otherHint?: string;
}

export const MultiSelectQuestion: React.FC<MultiSelectQuestionProps> = ({ id, label, invalid, options, value, onChange, otherValue, onOtherChange, maxSelections, exclusiveOption, otherHint }) => {
  const selected = Array.isArray(value) ? value : [];
  const atLimit = maxSelections !== undefined && selected.length >= maxSelections;
  const toggle = (option: string) => {
    let next = selected.includes(option) ? selected.filter((o) => o !== option) : [...selected, option];
    // The exclusive option and the rest can't be selected together: picking one clears the other.
    if (exclusiveOption && !selected.includes(option)) {
      next = option === exclusiveOption ? [option] : next.filter((o) => o !== exclusiveOption);
    }
    onChange(options.filter((o) => next.includes(o)));
  };
  const needsSpecify = selected.some(isPleaseSpecify);
  return (
    <QuestionCard id={id} label={label} invalid={invalid}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          const exclusive = option === exclusiveOption;
          return <ChoicePill key={option} option={option} active={active} disabled={!active && atLimit && !exclusive} onClick={() => toggle(option)} />;
        })}
      </div>
      {atLimit && (
        <p className="text-[12px] font-semibold mt-2.5" style={{ color: DARK }}>
          You&rsquo;ve selected the maximum of {maxSelections}.
        </p>
      )}
      {needsSpecify && onOtherChange && (
        <input
          type="text"
          value={typeof otherValue === 'string' ? otherValue : ''}
          onChange={(e) => onOtherChange(e.target.value)}
          placeholder={otherHint ? 'e.g. Perplexity, Midjourney' : 'Please specify...'}
          autoFocus
          className="w-full mt-3 rounded-lg px-3 py-2 text-[13px] text-[#2D3748] focus:outline-none"
          style={{ border: `1.5px solid ${PALE_BORDER}`, backgroundColor: '#F7FAFC' }}
          onFocus={(e) => (e.currentTarget.style.borderColor = ACCENT)}
          onBlur={(e) => (e.currentTarget.style.borderColor = PALE_BORDER)}
        />
      )}
      {needsSpecify && otherHint && <p className="text-[12px] text-[#718096] mt-1.5">{otherHint}</p>}
    </QuestionCard>
  );
};

interface OpenTextQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

export const OpenTextQuestion: React.FC<OpenTextQuestionProps> = ({ id, label, invalid, value, onChange }) => (
  <QuestionCard id={id} label={label} invalid={invalid}>
    <textarea
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      placeholder="Your thoughts..."
      className="w-full rounded-lg p-3 text-[13.5px] text-[#2D3748] resize-none focus:outline-none"
      style={{ border: `1.5px solid ${PALE_BORDER}`, backgroundColor: '#F7FAFC' }}
      onFocus={(e) => (e.currentTarget.style.borderColor = ACCENT)}
      onBlur={(e) => (e.currentTarget.style.borderColor = PALE_BORDER)}
    />
  </QuestionCard>
);
