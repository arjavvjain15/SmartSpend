import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Send, Bot, User, Loader2, ChevronDown, TrendingUp, Calendar, MessageSquare, BarChart2, Lightbulb } from 'lucide-react'
import { aiAPI } from '../../api'
import { useAuthStore } from '../../stores/authStore'
import { formatCurrency, getMonthName } from '../../utils/helpers'
import { useUIStore } from '../../stores/uiStore'
import AppLayout from '../../components/layout/AppLayout'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

const QUICK_PROMPTS = [
  "Where am I overspending?",
  "How can I reduce my expenses?",
  "Give me a savings plan",
  "What changed this month?",
  "What are my spending habits?",
]

function ChatMessage({ message, isUser }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{
          background: isUser
            ? '#059669'
            : 'var(--surface-card)',
          border: isUser ? 'none' : '1px solid var(--border)',
          color: isUser ? '#ffffff' : '#10b981',
        }}
      >
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4" />}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'text-white rounded-tr-sm bg-emerald-600'
            : 'text-[var(--text)] rounded-tl-sm bg-[var(--surface-card)]'
        }`}
        style={{
          border: isUser ? 'none' : '1px solid var(--border)',
        }}
      >
        {message.content}
        {message.generatedBy && !isUser && (
          <div className="mt-2 text-xs opacity-50 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {message.generatedBy === 'gemini' ? 'Gemini AI' : 'Rule-based insights'}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function AIPage() {
  const { user } = useAuthStore()
  const { currency } = useUIStore()
  const [tab, setTab] = useState('chat')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! I'm your SmartSpend AI assistant. I have access to your financial data and can help you understand your spending patterns, set better budgets, and achieve your financial goals. What would you like to know?`,
    },
  ])
  const [chatLoading, setChatLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['insights'],
    queryFn: () => aiAPI.getInsights().then((r) => r.data.data),
    enabled: tab === 'insights',
  })

  const { mutate: generateInsight, isPending: generating } = useMutation({
    mutationFn: ({ month, year }) => aiAPI.generateInsight({ month, year }),
    onSuccess: () => toast.success('Report generated!'),
    onError: () => toast.error('Generation failed'),
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg) return

    const userMsg = { id: Date.now(), role: 'user', content: msg }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setChatLoading(true)

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }))
      const res = await aiAPI.chat(msg, history)
      const { response, generatedBy } = res.data.data
      setMessages((m) => [...m, { id: Date.now() + 1, role: 'assistant', content: response, generatedBy }])
    } catch {
      setMessages((m) => [...m, { id: Date.now() + 1, role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    } finally {
      setChatLoading(false)
    }
  }

  const now = new Date()

  return (
    <AppLayout title="AI Assistant">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Tab Switch */}
        <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ background: 'var(--surface-card)', border: '1px solid var(--border)' }}>
          {['chat', 'insights'].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                tab === t ? 'bg-emerald-600 text-white' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t === 'chat' ? <><MessageSquare className="w-4 h-4" /> Chat</> : <><BarChart2 className="w-4 h-4" /> Monthly Reports</>}
            </button>
          ))}
        </div>

        {tab === 'chat' ? (
          <div className="glass-card overflow-hidden" style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} isUser={msg.role === 'user'} />
              ))}
              {chatLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="glass-card px-4 py-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                    <span className="text-sm text-[var(--text-muted)]">Analyzing your finances...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            <div className="px-4 py-2 border-t border-[var(--border)] flex gap-2 overflow-x-auto">
              {QUICK_PROMPTS.map((p) => (
                <button key={p} onClick={() => sendMessage(p)}
                  className="flex-shrink-0 text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all">
                  {p}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[var(--border)]">
              <div className="flex gap-3">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  placeholder="Ask about your finances..."
                  className="input-field flex-1"
                  disabled={chatLoading}
                />
                <Button onClick={() => sendMessage()} disabled={!input.trim() || chatLoading} loading={chatLoading}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--text-muted)]">AI-generated monthly financial reports</p>
              <Button onClick={() => generateInsight({ month: now.getMonth() + 1, year: now.getFullYear() })} loading={generating}>
                <Sparkles className="w-4 h-4" /> Generate This Month
              </Button>
            </div>

            {insightsLoading ? (
              <div className="glass-card p-8 text-center"><Loader2 className="w-6 h-6 animate-spin text-[var(--primary)] mx-auto" /></div>
            ) : !insights?.length ? (
              <div className="glass-card p-12 text-center">
                <Sparkles className="w-10 h-10 text-[var(--primary)] mx-auto mb-3" />
                <h3 className="text-base font-semibold text-[var(--text)] mb-2">No reports yet</h3>
                <p className="text-sm text-[var(--text-muted)] mb-4">Generate your first monthly financial report.</p>
                <Button onClick={() => generateInsight({ month: now.getMonth() + 1, year: now.getFullYear() })} loading={generating}>
                  <Sparkles className="w-4 h-4" /> Generate Report
                </Button>
              </div>
            ) : (
              insights.map((insight) => (
                <motion.div key={insight._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-[var(--text)]">
                        {getMonthName(insight.month)} {insight.year}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[var(--primary)]" />
                        {insight.report?.generatedBy === 'gemini' ? 'Gemini AI' : 'Rule-based'} · Generated {new Date(insight.generatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-[var(--text)]">{formatCurrency(insight.report?.totalSpent, currency)}</p>
                      <p className="text-xs text-[var(--text-muted)]">Total spent</p>
                    </div>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{insight.report?.summary}</p>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Budget Performance</p>
                      <p className="text-sm font-semibold text-[var(--text)]">{insight.report?.budgetPerformance}</p>
                    </div>
                    <div className="p-3 rounded-xl" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
                      <p className="text-xs text-[var(--text-muted)] mb-1">Health Score</p>
                      <p className="text-sm font-bold text-[var(--primary)]">{insight.report?.financialHealthScore}/100</p>
                    </div>
                  </div>

                  {insight.report?.savingsSuggestions?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Savings Suggestions
                      </p>
                      <ul className="space-y-1.5">
                        {insight.report.savingsSuggestions.map((s, i) => (
                          <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                            <span className="text-[var(--primary)] mt-0.5">→</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
