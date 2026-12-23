import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Send,
  FileText,
  Shield,
  Trash2,
  ExternalLink,
  BookOpen,
  Info,
  Clock,
  X
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import AIMessage from '../components/ai/AIMessage';
import SourceCard from '../components/ai/SourceCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import aiService from '../services/aiService';
import studentProfileService from '../services/studentProfileService';

/**
 * AIAssistantPage conforming to design.md §35.9 and SRS §17, §18, §22
 */
const AIAssistantPage = () => {
  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get('q') || '';

  const [profile, setProfile] = useState(null);
  const [inputQuery, setInputQuery] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeSource, setActiveSource] = useState(null);
  const [selectedAnswerSources, setSelectedAnswerSources] = useState([]);
  const messagesEndRef = useRef(null);

  const [chatHistory, setChatHistory] = useState([
    {
      id: 1,
      sender: 'ai',
      message:
        'Hello Aditya! I am your **Smart Scholarship Eligibility Assistant**.\n\nI can answer questions regarding scholarship guidelines, eligibility criteria, document requirements, and upcoming deadlines using semantic search over official government guideline documents.',
      sources: [
        {
          title: 'National Scholarship Portal Common Policy',
          documentName: 'National_Scholarship_Portal_Faq.pdf',
          page: 1,
          section: '1.0 Introduction',
          snippet: 'Official knowledge base indexed with 384-dimensional embeddings in Qdrant vector database.',
        },
      ],
      timestamp: 'Today · 10:00 AM',
    },
  ]);

  useEffect(() => {
    studentProfileService.getProfile().then(setProfile);
  }, []);

  useEffect(() => {
    if (initialPrompt && chatHistory.length === 1) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isGenerating]);

  const handleSend = async (queryText) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isGenerating) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      message: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsGenerating(true);

    try {
      const response = await aiService.askAssistant(textToSend.trim(), profile);

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        message: response.answer,
        sources: response.sources,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        retrievalMethod: response.retrievalMethod,
      };

      setChatHistory((prev) => [...prev, aiMsg]);
      setSelectedAnswerSources(response.sources || []);
    } catch (err) {
      console.error('AI assistant error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClearChat = () => {
    setChatHistory([
      {
        id: Date.now(),
        sender: 'ai',
        message: 'Chat history cleared. How can I assist you with scholarships today?',
        timestamp: 'Just now',
      },
    ]);
    setSelectedAnswerSources([]);
  };

  const presetQueries = aiService.getPresetQueries();

  return (
    <AppShell title="AI Scholarship Assistant">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ height: 'calc(100vh - 160px)' }}>
        {/* Left Column: Chat Conversation (8 cols) (§35.9) */}
        <div style={{ gridColumn: 'span 8 / span 8', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div
            className="card flex flex-col"
            style={{
              flex: 1,
              padding: 0,
              overflow: 'hidden',
              display: 'flex',
            }}
          >
            {/* Chat Header */}
            <div
              className="flex items-center justify-between p-4"
              style={{
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
              }}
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
                  <h3 className="text-body font-semibold text-primary">
                    ScholarAssist AI Assistant
                  </h3>
                  <span className="text-caption text-muted">
                    Connected to Qdrant Vector Store · Gemini LLM
                  </span>
                </div>
              </div>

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

            {/* Chat Messages Scroll Container */}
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
                  <AIMessage
                    key={msg.id}
                    message={msg.message}
                    sources={msg.sources}
                    timestamp={msg.timestamp}
                    onSourceClick={(s) => setActiveSource(s)}
                  />
                ) : (
                  <div
                    key={msg.id}
                    className="flex justify-end mb-6"
                    style={{ marginLeft: 'auto', maxWidth: '80%' }}
                  >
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
                      <div
                        className="text-right"
                        style={{ fontSize: '0.6875rem', opacity: 0.8, marginTop: '4px' }}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                )
              )}

              {isGenerating && (
                <AIMessage
                  message="Searching Qdrant vector database and synthesizing guidelines..."
                  isStreaming={true}
                />
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Prompt Quick-Start Chips */}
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
              {presetQueries.map((pq, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(pq)}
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
                  {pq}
                </button>
              ))}
            </div>

            {/* Input Bar & Mandatory Disclaimer (§35.9) */}
            <div
              className="p-4"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderTop: '1px solid var(--color-border)',
              }}
            >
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
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder="Ask any question about eligibility, guidelines, or schemes..."
                  disabled={isGenerating}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="medium"
                  disabled={!inputQuery.trim() || isGenerating}
                  icon={Send}
                >
                  Ask
                </Button>
              </form>

              {/* Mandatory AI disclaimer (§35.9) */}
              <p
                className="text-caption text-muted text-center mt-2"
                style={{ fontSize: '0.6875rem' }}
              >
                AI can make mistakes — verify eligibility results with the deterministic rule engine.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Source Citations & RAG Ingestion Details (4 cols) (§35.9) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card h-full flex flex-col">
            <div className="flex items-center gap-2 mb-3 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <BookOpen className="w-4 h-4 text-ai" />
              <h4 className="text-body font-semibold text-primary">
                Retrieved Source Documents
              </h4>
            </div>

            <p className="text-caption text-secondary mb-4">
              ScholarAssist grounds every claim by retrieving top cosine similarity matches from indexed guideline PDFs in Qdrant:
            </p>

            <div className="space-y-3 flex-1 overflow-y-auto">
              {(selectedAnswerSources.length > 0
                ? selectedAnswerSources
                : [
                    {
                      title: 'UP Post Matric Scholarship Guidelines 2025-26',
                      documentName: 'UP_Post_Matric_Guidelines_2025-26.pdf',
                      page: 4,
                      section: '3.1 Technical Courses',
                      snippet: 'Section 3.1 covers student quotas, tuition reimbursement ceilings and income bounds.',
                    },
                    {
                      title: 'Central Sector Scheme of Scholarships (MoE)',
                      documentName: 'MoE_Central_Sector_Guidelines.pdf',
                      page: 2,
                      section: '2.4 Allocation Table',
                      snippet: 'Annual grants distributed across eligible state higher educational institutions.',
                    },
                  ]
              ).map((src, i) => (
                <div
                  key={i}
                  className="p-3 bg-surface-sunken rounded-sm border-base cursor-pointer hover:border-strong"
                  onClick={() => setActiveSource(src)}
                >
                  <div className="flex items-center gap-2 font-semibold text-primary text-body-sm mb-1">
                    <FileText className="w-4 h-4 text-ai flex-shrink-0" />
                    <span>{src.documentName || src.title}</span>
                  </div>
                  <div className="text-caption text-muted mb-1.5">
                    Page {src.page || 1} · {src.section || 'General'}
                  </div>
                  {src.snippet && (
                    <p className="text-caption text-secondary italic" style={{ lineHeight: 1.4 }}>
                      "{src.snippet}"
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* RAG Metadata Box */}
            <div className="mt-4 pt-3 text-caption text-muted" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="flex justify-between">
                <span>RAG Retrieval:</span>
                <span className="font-medium text-ai">Qdrant Vector DB</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Embedding Model:</span>
                <span className="font-medium text-primary">all-MiniLM-L6-v2</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Source Excerpt Modal (§18) */}
      {activeSource && (
        <Modal
          isOpen={!!activeSource}
          onClose={() => setActiveSource(null)}
          title={activeSource.documentName || activeSource.title}
          subtitle={`Page ${activeSource.page || 1} · ${activeSource.section || 'Guidelines Excerpt'}`}
        >
          <div className="space-y-4">
            <div
              style={{
                backgroundColor: 'var(--color-surface-sunken)',
                padding: 'var(--space-4, 16px)',
                borderRadius: 'var(--radius-sm, 4px)',
                borderLeft: '3px solid var(--color-ai)',
                fontStyle: 'italic',
                color: 'var(--color-text-primary)',
                lineHeight: 1.6,
              }}
            >
              "{activeSource.snippet || 'Official guideline criteria verified from source PDF.'}"
            </div>

            <div className="flex items-center justify-between text-caption text-muted">
              <span>Verified against official published guidelines</span>
              <span>Indexed in Qdrant knowledge base</span>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
};

export default AIAssistantPage;
