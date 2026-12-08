import React from 'react';
import { LIKERT_LABELS, AnswerValue, DONT_KNOW } from '../../data/innovationReadinessQuestions';

const ACCENT = '#2B4C7E';
const DARK = '#1E3A5F';
const PALE_BORDER = '#C7D3E8';

export type { AnswerValue };

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

interface QuestionCardProps {
  label: string;
  children: React.ReactNode;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ label, children }) => (
  <div className="rounded-xl p-4 sm:p-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
    <p className="text-[14.5px] font-semibold text-[#1A202C] leading-[1.5] mb-4">{label}</p>
    {children}
  </div>
);

export interface LikertTableRow {
  id: string;
  label: string;
  value: AnswerValue;
  allowNotApplicable?: boolean;
  allowDontKnow?: boolean;
}

interface LikertTableProps {
  rows: LikertTableRow[];
  onChange: (id: string, value: AnswerValue) => void;
}

/** A block of Likert questions rendered as one table: the 1–5 scale labels (and "N/A") appear
 * once in the header instead of repeating under every question. */
export const LikertTable: React.FC<LikertTableProps> = ({ rows, onChange }) => {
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
              {LIKERT_LABELS.map((l) => (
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
              <tr key={row.id} style={{ backgroundColor: i % 2 === 1 ? '#EDF2F7' : 'transparent' }}>
                <td className="px-5 py-7 align-middle max-w-[280px] sm:max-w-[360px]">
                  <span className="text-[14px] font-semibold text-[#2D3748] leading-[1.45]">{row.label}</span>
                </td>
                {[1, 2, 3, 4, 5].map((score) => {
                  const active = row.value === score;
                  return (
                    <td key={score} className="text-center align-middle">
                      <button
                        type="button"
                        onClick={() => onChange(row.id, score)}
                        aria-label={`${row.label}: ${LIKERT_LABELS[score - 1]}`}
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface LikertMultiQuestionProps {
  label: string;
  items: string[];
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

/** One Likert row per item (e.g. one per AI tool), rolled up into a single tool→rating map answer. */
export const LikertMultiQuestion: React.FC<LikertMultiQuestionProps> = ({ label, items, value, onChange }) => {
  const record = value && typeof value === 'object' ? (value as Record<string, number | null>) : {};
  const rows: LikertTableRow[] = items.map((item) => ({ id: item, label: item, value: record[item] ?? undefined, allowNotApplicable: true }));
  const setItem = (item: string, v: AnswerValue) => onChange({ ...record, [item]: typeof v === 'number' ? v : null });

  return (
    <QuestionCard label={label}>
      <LikertTable rows={rows} onChange={setItem} />
    </QuestionCard>
  );
};

interface ToolUsageQuestionProps {
  label: string;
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
export const ToolUsageQuestion: React.FC<ToolUsageQuestionProps> = ({ label, tools, frequencyOptions, frequency, satisfaction, onFrequencyChange, onSatisfactionChange }) => {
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
    <QuestionCard label={label}>
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ minWidth: 900 }}>
            <thead>
              <tr style={{ backgroundColor: '#F7FAFC' }}>
                <th className="text-left px-4 py-3 text-[13px] font-semibold text-[#4A5568]">Tool</th>
                <th className="text-left px-4 py-3 text-[13px] font-semibold text-[#4A5568]">How often do you use it?</th>
                <th className="text-left px-4 py-3 text-[13px] font-semibold text-[#4A5568]">
                  How satisfied are you with it?
                  <span className="block text-[11px] font-normal text-[#A0AEC0]">1 = very dissatisfied, 5 = very satisfied</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool, i) => {
                const never = freq[tool] === neverLabel;
                return (
                  <tr key={tool} style={{ backgroundColor: i % 2 === 1 ? '#EDF2F7' : 'transparent' }}>
                    <td className="px-4 py-4 text-[14px] font-semibold text-[#2D3748] whitespace-nowrap">{tool}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {frequencyOptions.map((f) => (
                          <button key={f} type="button" onClick={() => setFreq(tool, f)} aria-label={`${tool}: used ${f}`} className="rounded-full px-3 py-1.5 text-[12px] font-semibold transition-all" style={pill(freq[tool] === f)}>
                            {f}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((score) => (
                          <button key={score} type="button" disabled={never} onClick={() => setSat(tool, score)} aria-label={`${tool}: satisfaction ${score}`} className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold transition-all" style={pill(sat[tool] === score, never)}>
                            {score}
                          </button>
                        ))}
                        <button type="button" onClick={() => setSat(tool, null)} aria-label={`${tool}: satisfaction not applicable`} className="h-9 px-2.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-all" style={pill(sat[tool] === null)}>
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

interface SingleSelectQuestionProps {
  label: string;
  options: string[];
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  /** Free-text value for whichever option asks the respondent to specify — a separate answer, not
   * a replacement for the selected option itself. */
  otherValue?: AnswerValue;
  onOtherChange?: (value: AnswerValue) => void;
}

export const SingleSelectQuestion: React.FC<SingleSelectQuestionProps> = ({ label, options, value, onChange, otherValue, onOtherChange }) => {
  const selectedNeedsSpecify = typeof value === 'string' && isPleaseSpecify(value);
  return (
    <QuestionCard label={label}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className="rounded-full px-4 py-2 text-[13px] font-semibold transition-all"
              style={{
                backgroundColor: active ? hexA(ACCENT, 0.14) : '#F7FAFC',
                border: active ? `1.5px solid ${ACCENT}` : `1px solid ${PALE_BORDER}`,
                color: active ? DARK : '#4A5568',
              }}
            >
              {option}
            </button>
          );
        })}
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
  label: string;
  options: string[];
  /** The selected options, in the order they appear in `options`. */
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
  /** Free-text value for the "please specify" option, stored as a separate answer. */
  otherValue?: AnswerValue;
  onOtherChange?: (value: AnswerValue) => void;
}

export const MultiSelectQuestion: React.FC<MultiSelectQuestionProps> = ({ label, options, value, onChange, otherValue, onOtherChange }) => {
  const selected = Array.isArray(value) ? value : [];
  const toggle = (option: string) => {
    const next = selected.includes(option) ? selected.filter((o) => o !== option) : [...selected, option];
    onChange(options.filter((o) => next.includes(o)));
  };
  const needsSpecify = selected.some(isPleaseSpecify);
  return (
    <QuestionCard label={label}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(option)}
              className="rounded-full px-4 py-2 text-[13px] font-semibold transition-all"
              style={{
                backgroundColor: active ? hexA(ACCENT, 0.14) : '#F7FAFC',
                border: active ? `1.5px solid ${ACCENT}` : `1px solid ${PALE_BORDER}`,
                color: active ? DARK : '#4A5568',
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
      {needsSpecify && onOtherChange && (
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

interface OpenTextQuestionProps {
  label: string;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

export const OpenTextQuestion: React.FC<OpenTextQuestionProps> = ({ label, value, onChange }) => (
  <QuestionCard label={label}>
    <p className="text-[11.5px] text-[#A0AEC0] mb-3 -mt-2">Optional</p>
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
