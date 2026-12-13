import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FilePlus2,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { FormField } from '../../types';
import {
  DraftChatHistoryTurn,
  runAiDraftChat,
} from '../../services/aiAssistant';
import { detectDraftScriptLanguage } from '../../services/placeholderPreserver';

interface ChatMessageItem {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestedClauseTitle?: string;
  suggestedClauseText?: string;
  clauseLanguage?: 'ur' | 'en';
  quickFollowUps?: string[];
}

interface DraftAiChatSidebarProps {
  lang: 'ur' | 'en';
  documentTitle: string;
  categoryName?: string;
  subcategoryName?: string;
  documentLanguage: 'ur' | 'en';
  liveDraftText: string;
  knownPlaceholders: string[];
  clauseTargetKey: string;
  longTextFields: FormField[];
  onClauseTargetChange: (key: string) => void;
  onInsertSuggestedClause: (clauseTitle: string, suggestedText: string) => void;
  onClose: () => void;
  className?: string;
}

export const DraftAiChatSidebar: React.FC<DraftAiChatSidebarProps> = ({
  lang,
  documentTitle,
  categoryName,
  subcategoryName,
  documentLanguage,
  liveDraftText,
  knownPlaceholders,
  clauseTargetKey,
  longTextFields,
  onClauseTargetChange,
  onInsertSuggestedClause,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [includeDraftContext, setIncludeDraftContext] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [insertedId, setInsertedId] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  const targetFieldLabel = useMemo(() => {
    if (clauseTargetKey === '__additional_clauses') {
      return isUrdu ? 'اضافی شقیں (Additional Clauses)' : 'Additional Clauses';
    }
    const found = longTextFields.find((f) => f.placeholder_key === clauseTargetKey);
    if (!found) return clauseTargetKey;
    return isUrdu ? found.label_ur || found.label : found.label;
  }, [clauseTargetKey, longTextFields, isUrdu]);

  const starterPrompts = useMemo(
    () =>
      isUrdu
        ? [
            'موجودہ مسودے کی قانونی زبان کو مزید پختہ اور عدالتی معیار کے مطابق بہتر بنائیں۔',
            'اس معاہدے میں کون سی اہم قانونی شق یا تحفظ کم ہے؟ وضاحت کریں۔',
            'ادائیگی، ڈیفالٹ اور معاہدہ منسوخی (Termination & Notice) کی ایک واضح شق تحریر کریں۔',
            'قانون شہادت 1984 کے مطابق دو گواہوں اور شناختی کارڈ تصدیق کی شق لکھیں۔',
          ]
        : [
            'Refine and strengthen the legal wording of the current draft.',
            'Clarify the key obligations and highlight any ambiguous clause in this draft.',
            'Draft a clear Termination, Breach Notice & Dispute Resolution clause.',
            'Write a two-witness attestation and CNIC verification clause under Qanun-e-Shahadat.',
          ],
    [isUrdu]
  );

  const handleSendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? inputValue).trim();
    if (!trimmed || isSending) return;

    const userItem: ChatMessageItem = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
    };

    const historyTurns: DraftChatHistoryTurn[] = messages.map((m) => ({
      role: m.role,
      text: m.suggestedClauseText
        ? `${m.text}\n\n${m.suggestedClauseTitle ? `${m.suggestedClauseTitle}:\n` : ''}${m.suggestedClauseText}`
        : m.text,
    }));

    setMessages((prev) => [...prev, userItem]);
    if (!overrideText) {
      setInputValue('');
    }
    setError(null);
    setIsSending(true);

    try {
      const response = await runAiDraftChat({
        message: trimmed,
        history: historyTurns,
        documentTitle,
        categoryName,
        subcategoryName,
        documentLanguage,
        uiLanguage: lang,
        draftText: includeDraftContext ? liveDraftText : undefined,
        clauseTargetLabel: targetFieldLabel,
        knownPlaceholders,
      });

      const assistantItem: ChatMessageItem = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        role: 'model',
        text: response.reply,
        suggestedClauseTitle: response.suggestedClauseTitle,
        suggestedClauseText: response.suggestedClauseText,
        clauseLanguage: response.clauseLanguage,
        quickFollowUps: response.quickFollowUps,
      };
      setMessages((prev) => [...prev, assistantItem]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isUrdu
          ? 'AI قانونی مشیر سے رابطہ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'
          : 'Could not reach the AI drafting assistant. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyClause = (id: string, title: string | undefined, text: string) => {
    const fullText = title ? `${title}\n${text}` : text;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(fullText);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  const handleInsertClause = (id: string, title: string | undefined, text: string) => {
    const resolvedTitle =
      title?.trim() || (isUrdu ? 'AI تجویز کردہ شق' : 'AI Refined Legal Clause');
    onInsertSuggestedClause(resolvedTitle, text);
    setInsertedId(id);
    setTimeout(() => setInsertedId((prev) => (prev === id ? null : prev)), 2400);
  };

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 overflow-hidden flex flex-col max-h-[760px] ${className}`}
    >
      {/* Header */}
      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="truncate">
                {isUrdu ? 'AI قانونی و مسودہ مشیر' : 'AI Legal Drafting Assistant'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {isUrdu
                ? 'شقوں کی وضاحت، قانونی زبان کی اصلاح اور نئی شقوں کی فوری تیاری'
                : 'Refine wording, clarify contract clauses, or draft custom provisions'}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError(null);
                }}
                title={isUrdu ? 'گفتگو صاف کریں' : 'Clear conversation'}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isUrdu ? 'سائیڈ بار بند کریں' : 'Close sidebar'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Target Insertion Selector & Context Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px]">
          <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 min-w-0 flex-1">
            <span className="whitespace-nowrap font-medium">
              {isUrdu ? 'اندراج کی جگہ:' : 'Insert into:'}
            </span>
            <select
              value={clauseTargetKey}
              onChange={(e) => onClauseTargetChange(e.target.value)}
              className="min-w-0 flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-600"
            >
              <option value="__additional_clauses">
                {isUrdu ? 'اضافی شقیں (Additional Clauses)' : 'Additional Clauses'}
              </option>
              {longTextFields.map((lf) => (
                <option key={lf.placeholder_key} value={lf.placeholder_key}>
                  {isUrdu ? lf.label_ur || lf.label : lf.label}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={includeDraftContext}
              onChange={(e) => setIncludeDraftContext(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-emerald-700 focus:ring-emerald-600"
            />
            <span>{isUrdu ? 'مکمل مسودہ پڑھیں' : 'Use live draft'}</span>
          </label>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 min-h-[280px] bg-white dark:bg-slate-900">
        {messages.length === 0 ? (
          <div className="space-y-3 py-2">
            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isUrdu
                ? 'آپ کسی بھی شق کا مطلب پوچھ سکتے ہیں، قانونی زبان کو سخت یا متوازن کروا سکتے ہیں، یا ایک کلک میں نئی شق شامل کروا سکتے ہیں۔'
                : 'Ask me to explain any contract term, polish informal language into court-ready legal phrasing, or draft a protective clause tailored to this deed.'}
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isUrdu ? 'فوری تجاویز:' : 'Quick prompts'}
              </div>
              {starterPrompts.map((promptText, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(promptText)}
                  dir={detectDraftScriptLanguage(promptText) === 'ur' ? 'rtl' : 'ltr'}
                  className={`w-full text-start px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 hover:bg-emerald-50 dark:bg-slate-950/60 dark:hover:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 transition-colors ${
                    detectDraftScriptLanguage(promptText) === 'ur' ? 'font-urdu leading-relaxed' : ''
                  }`}
                >
                  {promptText}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const msgScriptIsUrdu = detectDraftScriptLanguage(msg.text) === 'ur';
            const clauseScriptIsUrdu = msg.suggestedClauseText
              ? (msg.clauseLanguage || detectDraftScriptLanguage(msg.suggestedClauseText)) === 'ur'
              : false;

            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div
                    dir={msgScriptIsUrdu ? 'rtl' : 'ltr'}
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs bg-emerald-700 text-white dark:bg-emerald-600 whitespace-pre-wrap leading-relaxed ${
                      msgScriptIsUrdu ? 'font-urdu' : ''
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-2.5">
                <div
                  dir={msgScriptIsUrdu ? 'rtl' : 'ltr'}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed ${
                    msgScriptIsUrdu ? 'font-urdu' : ''
                  }`}
                >
                  {msg.text}
                </div>

                {msg.suggestedClauseText && (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/25 overflow-hidden">
                    <div className="px-3 py-2 border-b border-emerald-200/70 dark:border-emerald-500/30 flex items-center justify-between gap-2">
                      <span
                        dir={clauseScriptIsUrdu ? 'rtl' : 'ltr'}
                        className={`text-[11px] font-bold text-emerald-900 dark:text-emerald-200 truncate ${
                          clauseScriptIsUrdu ? 'font-urdu' : ''
                        }`}
                      >
                        {msg.suggestedClauseTitle ||
                          (isUrdu ? 'تجویز کردہ قانونی متن' : 'Suggested Legal Wording')}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyClause(
                              msg.id,
                              msg.suggestedClauseTitle,
                              msg.suggestedClauseText!
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>
                            {copiedId === msg.id
                              ? isUrdu
                                ? 'کاپی'
                                : 'Copied'
                              : isUrdu
                              ? 'کاپی'
                              : 'Copy'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleInsertClause(
                              msg.id,
                              msg.suggestedClauseTitle,
                              msg.suggestedClauseText!
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                        >
                          {insertedId === msg.id ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <FilePlus2 className="w-3 h-3" />
                          )}
                          <span>
                            {insertedId === msg.id
                              ? isUrdu
                                ? 'شامل ہو گیا'
                                : 'Inserted'
                              : isUrdu
                              ? 'مسودے میں شامل کریں'
                              : 'Insert into Draft'}
                          </span>
                        </button>
                      </div>
                    </div>
                    <div
                      dir={clauseScriptIsUrdu ? 'rtl' : 'ltr'}
                      className={`p-3 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto ${
                        clauseScriptIsUrdu ? 'font-urdu' : 'font-serif'
                      }`}
                    >
                      {msg.suggestedClauseText}
                    </div>
                  </div>
                )}

                {msg.quickFollowUps && msg.quickFollowUps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.quickFollowUps.map((fq, fIdx) => (
                      <button
                        key={fIdx}
                        type="button"
                        disabled={isSending}
                        onClick={() => handleSendMessage(fq)}
                        dir={detectDraftScriptLanguage(fq) === 'ur' ? 'rtl' : 'ltr'}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300 text-start transition-colors disabled:opacity-50"
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700 dark:text-emerald-400" />
            <span>
              {isUrdu ? 'قانونی مشیر جواب تیار کر رہا ہے...' : 'Drafting legal response...'}
            </span>
          </div>
        )}

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs">
            {error}
          </div>
        )}

        <div ref={threadEndRef} />
      </div>

      {/* Composer */}
      <div className="p-3 bg-slate-50 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-end gap-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            rows={2}
            dir={
              inputValue
                ? detectDraftScriptLanguage(inputValue) === 'ur'
                  ? 'rtl'
                  : 'ltr'
                : isUrdu
                ? 'rtl'
                : 'ltr'
            }
            placeholder={
              isUrdu
                ? 'کسی شق کی وضاحت پوچھیں یا قانونی عبارت بہتر کروائیں...'
                : 'Ask to refine legal wording, clarify a clause, or draft a provision...'
            }
            className="flex-1 min-w-0 resize-none rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={isSending || !inputValue.trim()}
            aria-label={isUrdu ? 'پیغام بھیجیں' : 'Send message'}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {isSending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isUrdu ? 'بھیجیں' : 'Send'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
