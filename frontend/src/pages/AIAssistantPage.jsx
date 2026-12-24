import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, FileText, Send, Shield, Sparkles, Trash2 } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import AIMessage from '../components/ai/AIMessage';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import aiService from '../services/aiService';
import { catalogRequest } from '../services/catalogApi';

function formatCitation(citation) {
  const locator = citation.page != null
    ? `Page ${citation.page}`
    : citation.lineStart != null
      ? `Lines ${citation.lineStart}–${citation.lineEnd}`
      : 'Approved guideline';
  return {
    documentId: citation.documentId,
    title: citation.documentTitle,
    documentName: citation.documentTitle,
    page: citation.page,
    section: locator,
    snippet: citation.excerpt,
  };
}

function formatAssistantText(res) {
  const lines = [res.answer];
  if (res.eligibility) {
    lines.push(
      `\nOfficial Rule Engine Status: ${res.eligibility.eligibilityStatus} (Window: ${res.eligibility.availability})`
    );
    if (res.eligibility.missingProfileFields?.length) {
      lines.push(`Missing profile fields: ${res.eligibility.missingProfileFields.join(', ')}`);
    }
    if (res.eligibility.manualChecks?.length) {
      lines.push(`Manual checks: ${res.eligibility.manualChecks.join('; ')}`);
    }
  }
  if (res.scholarships?.length) {
    lines.push(
      ...res.scholarships.map(
        (s) => `• ${s.title} (${s.academicYear}) — ${s.availability}${s.deadline ? `, deadline ${s.deadline}` : ''}`
      )
    );
  }
  if (res.citations?.length && res.mode === 'EXCERPTS_ONLY') {
    lines.push(
      ...res.citations.map((c) => {
        const loc = c.page != null ? `p.${c.page}` : `lines ${c.lineStart}-${c.lineEnd}`;
        return `\n[${c.documentTitle}, ${loc}]\n${c.excerpt}`;
      })
    );
  }
  if (res.warning) {
    lines.push(`\nNote: ${res.warning}`);
  }
  return lines.filter(Boolean).join('\n');
}

const INITIAL_MESSAGE = {
  id: 1,
  sender: 'ai',
  message:
    'I am your Smart Scholarship Assistant. Select a published scholarship for policy, eligibility, document, or guideline questions, or choose a quick action below.',
  sources: [],
  scholarships: [],
  timestamp: 'Ready',
};

export default function AIAssistantPage() {
  const [searchParams] = useSearchParams();
  const initialVersionId = searchParams.get('versionId') || '';
  const initialPrompt = searchParams.get('q') || '';

  const [scholarships, setScholarships] = useState([]);
  const [selectedVersionId, setSelectedVersionId] = useState(initialVersionId);
  const [inputQuery, setInputQuery] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeSource, setActiveSource] = useState(null);
  const [selectedAnswerSources, setSelectedAnswerSources] = useState([]);
  const [chatHistory, setChatHistory] = useState([INITIAL_MESSAGE]);
  const messagesEndRef = useRef(null);
  const autoSentRef = useRef(false);

  useEffect(() => {
    aiService
      .listPublishedScholarships()
      .then((page) => setScholarships(page.items || []))
      .catch(() => {});
  }, []);

  // Auto-send a prompt arriving via ?q= (e.g. Dashboard quick-action chips)
  useEffect(() => {
    if (autoSentRef.current || !initialPrompt.trim() || isGenerating) return;
    autoSentRef.current = true;
    handleSend(initialPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt, scholarships.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  async function handleSend(queryText, intent = 'AUTO') {
    const textToSend = (queryText ?? inputQuery).trim();
    if (!textToSend || isGenerating) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      message: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatHistory((prev) => [...prev, userMsg]);
    if (queryText == null) setInputQuery('');
    setIsGenerating(true);

    try {
      const response = await aiService.queryAssistant({
        question: textToSend.slice(0, 1000),
        intent,
        versionId: selectedVersionId || null,
      });
      const sources = (response.citations || []).map(formatCitation);
      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        message: formatAssistantText(response),
        sources,
        scholarships: response.scholarships || [],
        mode: response.mode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatHistory((prev) => [...prev, aiMsg]);
      setSelectedAnswerSources(sources);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          message: err.message || 'Could not reach the assistant service.',
          sources: [],
          scholarships: [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  }

  async function downloadDocument(documentId, fileName) {
    const blob = await catalogRequest(`/documents/${documentId}/download`, { binary: true });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = fileName || 'guideline';
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleClearChat() {
    setChatHistory([{ ...INITIAL_MESSAGE, id: Date.now(), timestamp: 'Just now' }]);
    setSelectedAnswerSources([]);
  }

  const quickActions = aiService.getQuickActions();

  return (
    <AppShell title="AI Scholarship Assistant">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ height: 'calc(100vh - 160px)' }}>
        <div style={{ gridColumn: 'span 8 / span 8', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div className="card flex flex-col" style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex' }}>
            <div
              className="flex flex-wrap items-center justify-between gap-3 p-4"
              style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--color-ai)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-body font-semibold text-primary">ScholarAssist Query Router</h3>
                  <span className="text-caption text-muted">
                    Catalog · Deterministic Rule Engine · Scoped Guideline Evidence
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Scholarship context"
                  className="input"
                  style={{ maxWidth: '280px' }}
                  value={selectedVersionId}
                  onChange={(e) => setSelectedVersionId(e.target.value)}
                >
                  <option value="">All published scholarships</option>
                  {scholarships.map((s) => (
                    <option key={s.versionId} value={s.versionId}>
                      {s.title} ({s.academicYear})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="btn-icon btn-icon-sm"
                  title="Clear conversation"
                  aria-label="Clear conversation"
                >
                  <Trash2 className="w-4 h-4 text-muted hover:text-error" />
                </button>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: 'var(--space-5, 20px)',
                backgroundColor: 'var(--color-background)',
              }}
            >
              {chatHistory.map((msg) =>
                msg.sender === 'ai' ? (
                  <div key={msg.id}>
                    <AIMessage
                      message={msg.message}
                      sources={msg.sources}
                      timestamp={msg.timestamp}
                      onSourceClick={(s) => setActiveSource(s)}
                    />
                    {msg.scholarships?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4 ml-11">
                        {msg.scholarships.map((s) => (
                          <Link key={s.id} to={`/scholarships/${s.id}`} className="btn-outline text-caption">
                            Open {s.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div key={msg.id} className="flex justify-end mb-6" style={{ marginLeft: 'auto', maxWidth: '80%' }}>
                    <div
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-text-inverse, #FFFFFF)',
                        borderRadius: 'var(--radius-md, 8px)',
                        padding: 'var(--space-3, 12px) var(--space-4, 16px)',
                        fontSize: 'var(--font-size-body, 0.9375rem)',
                        lineHeight: 1.5,
                      }}
                    >
                      {msg.message}
                      <div className="text-right" style={{ fontSize: '0.6875rem', opacity: 0.8, marginTop: '4px' }}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                )
              )}

              {isGenerating && <AIMessage message="Checking catalog, rule engine, and approved guidelines..." isStreaming />}
              <div ref={messagesEndRef} />
            </div>

            <div
              className="p-3"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderTop: '1px solid var(--color-border)',
                overflowX: 'auto',
                whiteSpace: 'nowrap',
                display: 'flex',
                gap: '8px',
              }}
            >
              {quickActions.map((action) => (
                <button
                  key={action.intent}
                  type="button"
                  onClick={() => handleSend(action.question, action.intent)}
                  className="text-caption"
                  style={{
                    backgroundColor: 'var(--color-surface-sunken)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '4px 12px',
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>

            <div className="p-4" style={{ backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-3"
              >
                <input
                  type="text"
                  className="input"
                  maxLength={1000}
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="Ask about eligibility, deadlines, documents, or approved guidelines (max 1,000 chars)..."
                  disabled={isGenerating}
                />
                <Button type="submit" variant="primary" size="medium" disabled={!inputQuery.trim() || isGenerating} icon={Send}>
                  Ask
                </Button>
              </form>
              <p className="text-caption text-muted text-center mt-2" style={{ fontSize: '0.6875rem' }}>
                Eligibility and deadlines come from the authoritative catalog and rule engine. Verify official guideline citations before applying.
              </p>
            </div>
          </div>
        </div>

        <div style={{ gridColumn: 'span 4 / span 4', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-ai" />
              <h3 className="text-body font-semibold text-primary">Approved Evidence</h3>
            </div>
            {selectedAnswerSources.length === 0 ? (
              <p className="text-caption text-muted">
                Citations from approved guideline documents will appear here when a guideline query returns evidence.
              </p>
            ) : (
              <ul className="space-y-2">
                {selectedAnswerSources.map((src, idx) => (
                  <li key={idx}>
                    <button
                      type="button"
                      className="btn-outline w-full text-left text-caption"
                      onClick={() => setActiveSource(src)}
                    >
                      <FileText className="w-3.5 h-3.5 inline mr-1.5" />
                      {src.documentName} · {src.section}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-primary" />
              <h3 className="text-body font-semibold text-primary">Safety &amp; Privacy</h3>
            </div>
            <p className="text-caption text-muted">
              Personal identifiers are redacted before guideline retrieval, and chat messages are kept only for this browser session.
            </p>
          </div>
        </div>
      </div>

      {activeSource && (
        <Modal isOpen={Boolean(activeSource)} onClose={() => setActiveSource(null)} title={activeSource.documentName}>
          <div className="space-y-3">
            <p className="text-caption text-muted">{activeSource.section}</p>
            <p className="text-body" style={{ whiteSpace: 'pre-wrap' }}>{activeSource.snippet}</p>
            {activeSource.documentId && (
              <Button
                variant="outline"
                onClick={() => downloadDocument(activeSource.documentId, activeSource.documentName)}
              >
                Download approved guideline
              </Button>
            )}
          </div>
        </Modal>
      )}
    </AppShell>
  );
}
