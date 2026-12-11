import React from 'react';
import { Check, Plus, X } from 'lucide-react';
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

interface ToolUsageQuestionProps {
  id: string;
  label: string;
  invalid?: boolean;
  /** Tools ticked in the previous question — fixed rows. */
  tools: string[];
  /** Rows added with "Add another tool": row id → tool name as typed. */
  extraRows: Record<string, string>;
  /** "Other" was ticked: show a row to name that tool even before any row is added. */
  otherTicked?: boolean;
  /** Most rows the table may hold, ticked and added together. */
  maxRows: number;
  frequencyOptions: string[];
  /** tool → frequency label (context only) */
  frequency: AnswerValue;
  /** tool → 1–5 satisfaction, or null for N/A (scored) */
  satisfaction: AnswerValue;
  onExtraRowsChange: (value: Record<string, string>) => void;
  onFrequencyChange: (value: AnswerValue) => void;
  onSatisfactionChange: (value: AnswerValue) => void;
}

/** One table, a row per AI tool: a "how often" dropdown, then satisfaction 1–5 and N/A with
 * their labels shown once in the header. A tool used "Never" has nothing to rate: its
 * satisfaction circles grey out and it's recorded as N/A. Below the ticked tools the respondent
 * can add rows of their own, typing the tool's name, up to `maxRows` rows in all. Answers are
 * keyed by tool name, so renaming an added row carries its answers over. */
export const ToolUsageQuestion: React.FC<ToolUsageQuestionProps> = ({ id, label, invalid, tools, extraRows, otherTicked, maxRows, frequencyOptions, frequency, satisfaction, onExtraRowsChange, onFrequencyChange, onSatisfactionChange }) => {
  const freq = frequency && typeof frequency === 'object' ? (frequency as Record<string, string>) : {};
  const sat = satisfaction && typeof satisfaction === 'object' ? (satisfaction as Record<string, number | null>) : {};
  const neverLabel = frequencyOptions[0];

  const setFreq = (tool: string, f: string) => {
    onFrequencyChange({ ...freq, [tool]: f });
    if (f === neverLabel) {
      onSatisfactionChange({ ...sat, [tool]: null });
    } else if (freq[tool] === neverLabel) {
      // Moving off "Never": the automatic N/A no longer applies, so ask for a real rating.
      const { [tool]: _dropped, ...rest } = sat;
      onSatisfactionChange(rest);
    }
  };
  const setSat = (tool: string, v: number | null) => onSatisfactionChange({ ...sat, [tool]: v });

  // With "Other" ticked and no rows added yet, one blank row is shown ready to name. It becomes a
  // real row as soon as something is typed in it.
  const OTHER_ROW = 'other';
  const extraIds = Object.keys(extraRows).length === 0 && otherTicked ? [OTHER_ROW] : Object.keys(extraRows);
  const nameOf = (rowId: string) => extraRows[rowId] ?? '';
  const rowCount = tools.length + extraIds.length;
  const canAdd = rowCount < maxRows;
  /** How many rows (ticked or added, other than `exceptId`) already use this name, case ignored. */
  const nameUses = (name: string, exceptId?: string) => {
    const key = name.trim().toLowerCase();
    return (
      tools.filter((t) => t.toLowerCase() === key).length +
      extraIds.filter((rid) => rid !== exceptId && nameOf(rid).trim().toLowerCase() === key).length
    );
  };
  /** Moves (or with `to` undefined, drops) a tool's answers when no other row still uses its name. */
  const moveAnswers = (from: string, to: string | undefined, rowId: string) => {
    if (!from || nameUses(from, rowId) > 0) return;
    const shift = (rec: Record<string, unknown>) => {
      if (!(from in rec)) return null;
      const { [from]: v, ...rest } = rec;
      return to && !(to in rest) ? { ...rest, [to]: v } : rest;
    };
    const f = shift(freq);
    const s = shift(sat);
    if (f) onFrequencyChange(f as AnswerValue);
    if (s) onSatisfactionChange(s as AnswerValue);
  };
  const addRow = () => {
    if (!canAdd) return;
    onExtraRowsChange({ ...extraRows, [`row${Date.now().toString(36)}`]: '' });
  };
  const renameRow = (rowId: string, name: string) => {
    const from = nameOf(rowId).trim();
    const to = name.trim();
    if (from !== to && to && nameUses(to, rowId) === 0) moveAnswers(from, to, rowId);
    else if (from !== to) moveAnswers(from, undefined, rowId);
    onExtraRowsChange({ ...extraRows, [rowId]: name });
  };
  const removeRow = (rowId: string) => {
    moveAnswers(nameOf(rowId).trim(), undefined, rowId);
    const { [rowId]: _gone, ...rest } = extraRows;
    onExtraRowsChange(rest);
  };

  const circle = (active: boolean, ariaLabel: string, onClick: () => void, disabled = false, content: React.ReactNode = null) => (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      className="w-9 h-9 rounded-full mx-auto flex items-center justify-center text-[12px] font-bold transition-all disabled:cursor-not-allowed"
      style={{
        backgroundColor: active ? ACCENT : '#F7FAFC',
        border: active ? `1.5px solid ${ACCENT}` : '1px solid #E2E8F0',
        color: active ? '#FFFFFF' : '#A0AEC0',
        opacity: disabled && !active ? 0.35 : 1,
      }}
    >
      {content ?? (active ? <Check size={15} strokeWidth={3} /> : null)}
    </button>
  );

  const groupHead = 'px-2 pt-4 pb-1 text-center text-[13px] font-bold text-[#2D3748]';
  const colHead = 'px-1 pt-1 pb-3 text-center align-bottom text-[12px] font-semibold text-[#4A5568] leading-[1.3]';
  const divider = { borderLeft: '1px solid #E2E8F0' };

  /** One table row. `tool` is the name its answers are stored under — blank for an added row with
   * no usable name yet, which keeps its dropdown and circles disabled until it has one. */
  const renderRow = (key: string, tool: string, i: number, nameCell: React.ReactNode, nameInvalid = false, note?: string) => {
    const unnamed = !tool;
    const never = !unnamed && freq[tool] === neverLabel;
    const rowMissing = invalid && (nameInvalid || (!unnamed && (freq[tool] === undefined || sat[tool] === undefined)));
    const who = tool || 'Added tool';
    return (
      <tr
        key={key}
        data-qid={`tool:${tool || key}`}
        style={{ backgroundColor: rowMissing ? 'rgba(197,48,48,0.06)' : i % 2 === 1 ? '#EDF2F7' : 'transparent', scrollMarginTop: 96 }}
      >
        <td className="pl-5 pr-2 py-5 align-middle text-[14px] font-semibold text-[#2D3748]" style={{ borderLeft: rowMissing ? `3px solid ${ERROR}` : '3px solid transparent' }}>
          {nameCell}
          {note && <p className="text-[11.5px] font-semibold mt-1" style={{ color: ERROR }}>{note}</p>}
        </td>
        <td className="px-4 align-middle">
          <select
            value={unnamed ? '' : freq[tool] ?? ''}
            disabled={unnamed}
            onChange={(e) => setFreq(tool, e.target.value)}
            aria-label={`${who}: how often`}
            className="w-full rounded-lg px-2.5 py-1.5 text-[13px] focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              border: `1.5px solid ${!unnamed && freq[tool] ? ACCENT : PALE_BORDER}`,
              backgroundColor: !unnamed && freq[tool] ? hexA(ACCENT, 0.08) : '#FFFFFF',
              color: !unnamed && freq[tool] ? DARK : '#A0AEC0',
              fontWeight: !unnamed && freq[tool] ? 600 : 400,
            }}
          >
            <option value="" disabled>{unnamed ? 'Name the tool first' : 'Select how often…'}</option>
            {frequencyOptions.map((f) => (
              <option key={f} value={f} style={{ color: '#2D3748', fontWeight: 400 }}>{f}</option>
            ))}
          </select>
        </td>
        {[1, 2, 3, 4, 5].map((n) => (
          <td key={n} className="text-center align-middle" style={n === 1 ? divider : undefined}>
            {circle(!unnamed && sat[tool] === n, `${who}: satisfaction ${n} – ${SATISFACTION_LABELS[n - 1]}`, () => setSat(tool, n), unnamed || never, n)}
          </td>
        ))}
        <td className="text-center align-middle">
          {circle(!unnamed && sat[tool] === null, `${who}: satisfaction not applicable`, () => setSat(tool, null), unnamed, <>&ndash;</>)}
        </td>
      </tr>
    );
  };

  return (
    <QuestionCard id={id} label={label} invalid={invalid} invalidText="Please answer both questions for every tool, and give each added tool a name.">
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E2E8F0' }}>
        <div className="overflow-x-auto">
          {/* Fixed layout with set column shares, so the satisfaction circles get as much room as
              the tool name and dropdown instead of being squeezed to the right. */}
          <table className="w-full border-collapse" style={{ minWidth: 760, tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: '20%' }} />
              <col style={{ width: '20%' }} />
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <col key={n} style={{ width: `${60 / 6}%` }} />
              ))}
            </colgroup>
            <thead>
              <tr style={{ backgroundColor: '#F7FAFC' }}>
                <th rowSpan={2} className="text-left px-5 pb-3 align-bottom text-[13px] font-semibold text-[#4A5568]">Tool</th>
                <th rowSpan={2} className="text-left px-4 pb-3 align-bottom text-[13px] font-bold text-[#2D3748]">How often do you use it?</th>
                <th colSpan={6} className={groupHead} style={divider}>
                  How satisfied are you with the AI tool?
                </th>
              </tr>
              <tr style={{ backgroundColor: '#F7FAFC' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <th key={n} className={colHead} style={n === 1 ? divider : undefined}>{SATISFACTION_LABELS[n - 1]}</th>
                ))}
                <th className={`${colHead} uppercase text-[#A0AEC0]`}>N/A</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool, i) => renderRow(tool, tool, i, <span>{tool}</span>))}
              {extraIds.map((rowId, j) => {
                const name = nameOf(rowId).trim();
                const duplicate = !!name && nameUses(name, rowId) > 0;
                const nameMissing = invalid && (!name || duplicate);
                return renderRow(
                  rowId,
                  duplicate ? '' : name,
                  tools.length + j,
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={nameOf(rowId)}
                      onChange={(e) => renameRow(rowId, e.target.value)}
                      placeholder={rowId === OTHER_ROW ? 'Name your other tool' : 'Tool name'}
                      aria-label={`Added tool ${j + 1}: name`}
                      maxLength={60}
                      className="min-w-0 flex-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#2D3748] focus:outline-none"
                      style={{ border: `1.5px solid ${nameMissing ? ERROR : name ? ACCENT : PALE_BORDER}`, backgroundColor: '#FFFFFF' }}
                    />
                    {/* With "Other" ticked one named row is required, so its last row can't be removed. */}
                    {otherTicked && extraIds.length === 1 ? <span className="shrink-0 w-7" /> : <button
                      type="button"
                      onClick={() => removeRow(rowId)}
                      aria-label={`Remove added tool ${j + 1}`}
                      title="Remove this row"
                      className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[#718096] hover:bg-[#EDF2F7] hover:text-[#2D3748] transition-colors"
                    >
                      <X size={15} />
                    </button>}
                  </div>,
                  nameMissing,
                  duplicate ? 'This tool is already in the table.' : undefined,
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-3">
        <button
          type="button"
          onClick={addRow}
          disabled={!canAdd}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-3.5 py-2 rounded-full transition-colors hover:bg-[#EDF2F7] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          style={{ color: DARK, border: `1px solid ${PALE_BORDER}` }}
        >
          <Plus size={15} /> Add another tool
        </button>
        <span className="text-[12px] text-[#718096]">
          {canAdd ? `${rowCount} of ${maxRows} rows` : `${maxRows} of ${maxRows} rows — that's the most you can add`}
        </span>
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
