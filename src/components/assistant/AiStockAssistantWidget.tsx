import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  RotateCcw,
  Send,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  buildWelcomeMessage,
  generateAssistantReply,
  MODE_BADGE_LABELS,
  QUICK_CHIPS_BY_MODE,
  type AssistantActionButton,
  type AssistantLiveContext,
  type AssistantMode,
} from '../../data/assistantEngine';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  highlights?: string[];
  actions?: AssistantActionButton[];
  timestamp: string;
}

interface AiStockAssistantWidgetProps {
  mode: AssistantMode;
  liveContext?: AssistantLiveContext;
  onNavigateTab?: (tabId: string) => void;
  onOpenWizard?: () => void;
  onOpenDemo?: () => void;
}

function getTimeLabel(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function AiStockAssistantWidget({
  mode,
  liveContext = {},
  onNavigateTab,
  onOpenWizard,
  onOpenDemo,
}: AiStockAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const welcome = buildWelcomeMessage(mode, liveContext);
    return [
      {
        id: 'welcome-0',
        sender: 'assistant',
        text: welcome.text,
        highlights: welcome.highlights,
        actions: welcome.actions,
        timestamp: getTimeLabel(),
      },
    ];
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  // Reset welcome message when active business mode switches so context stays accurate
  useEffect(() => {
    const welcome = buildWelcomeMessage(mode, liveContext);
    setMessages([
      {
        id: `welcome-${mode}-${Date.now()}`,
        sender: 'assistant',
        text: welcome.text,
        highlights: welcome.highlights,
        actions: welcome.actions,
        timestamp: getTimeLabel(),
      },
    ]);
    setIsTyping(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const quickChips = useMemo(() => QUICK_CHIPS_BY_MODE[mode], [mode]);

  const sendQuery = (rawText: string) => {
    const query = rawText.trim();
    if (!query || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: getTimeLabel(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    typingTimerRef.current = window.setTimeout(() => {
      const reply = generateAssistantReply(query, mode, liveContext);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          highlights: reply.highlights,
          actions: reply.actions,
          timestamp: getTimeLabel(),
        },
      ]);
      setIsTyping(false);
    }, 680);
  };

  const handleResetChat = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTyping(false);
    const welcome = buildWelcomeMessage(mode, liveContext);
    setMessages([
      {
        id: `welcome-reset-${Date.now()}`,
        sender: 'assistant',
        text: welcome.text,
        highlights: welcome.highlights,
        actions: welcome.actions,
        timestamp: getTimeLabel(),
      },
    ]);
  };

  const handleActionClick = async (msgId: string, action: AssistantActionButton) => {
    if (action.type === 'navigate' && action.targetTab && onNavigateTab) {
      onNavigateTab(action.targetTab);
      return;
    }
    if (action.type === 'open_wizard' && onOpenWizard) {
      onOpenWizard();
      return;
    }
    if (action.type === 'open_demo' && onOpenDemo) {
      onOpenDemo();
      setIsOpen(false);
      return;
    }
    if (action.type === 'copy' && action.copyText) {
      try {
        await navigator.clipboard.writeText(action.copyText);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = action.copyText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const key = `${msgId}-${action.label}`;
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  return (
    <>
      {/* Floating Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="CC Asistan Sanal Stok Asistanı"
          className="fixed bottom-22 right-4 sm:right-5 z-40 w-[calc(100vw-2rem)] sm:w-[372px] h-[508px] max-h-[calc(100vh-7.25rem)] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#165DFF] text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold leading-tight truncate">CC Asistan</h2>
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 ring-2 ring-white/30"
                    title="Çevrimiçi"
                  />
                </div>
                <p className="mt-0.5 text-[11px] text-blue-100 truncate">
                  {MODE_BADGE_LABELS[mode]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Sohbeti temizle"
                title="Sohbeti temizle"
                className="p-1.5 rounded-lg text-white/85 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="CC Asistanı kapat"
                className="p-1.5 rounded-lg text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FAFC] dark:bg-[#0B1120]">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? 'bg-[#165DFF] text-white rounded-br-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.highlights && msg.highlights.length > 0 && (
                      <ul className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {msg.highlights.map((h, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#0F766E] dark:bg-teal-400 shrink-0 mt-1.5"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {msg.actions.map((act) => {
                          const isCopied = copiedId === `${msg.id}-${act.label}`;
                          return (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => void handleActionClick(msg.id, act)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                act.type === 'copy'
                                  ? 'bg-teal-50 text-[#0F766E] border border-teal-200 hover:bg-teal-100 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800'
                                  : 'bg-blue-50 text-[#165DFF] border border-blue-200 hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
                              }`}
                            >
                              {act.type === 'copy' ? (
                                isCopied ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )
                              ) : act.type === 'open_wizard' ? (
                                <Upload className="w-3 h-3" />
                              ) : (
                                <ArrowRight className="w-3 h-3" />
                              )}
                              <span>{isCopied ? 'Kopyalandı!' : act.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400 font-mono-num">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-[#165DFF] animate-pulse" />
                  <span>CC Asistan yazıyor...</span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Context-Aware Quick Question Chips */}
          <div className="px-3 pt-2.5 pb-1.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 shrink-0">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isTyping}
                onClick={() => sendQuery(chip)}
                className="px-2.5 py-1 rounded-full border border-blue-200/80 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/35 text-[11px] font-medium text-[#165DFF] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors text-left cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Message Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(inputValue);
            }}
            className="p-3 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Stok, sipariş, SKT veya kâr sorun..."
              aria-label="CC Asistana mesaj yazın"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              aria-label="Mesaj gönder"
              className="w-9 h-9 rounded-xl bg-[#165DFF] text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'CC Asistanı küçült' : 'CC Asistan sanal stok asistanını aç'}
        aria-expanded={isOpen}
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#165DFF] hover:bg-blue-700 text-white shadow-xl hover:shadow-2xl transition-all flex items-center justify-center cursor-pointer ring-4 ring-blue-500/15"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold leading-none border-2 border-white dark:border-slate-900 shadow-xs">
            AI
          </span>
        )}
      </button>
    </>
  );
}
