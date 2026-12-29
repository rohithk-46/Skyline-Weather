import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, Sparkles, X } from 'lucide-react'
import type { CityWeatherPreview, TemperatureUnit } from '../../types/weather'
import {
  QUICK_PROMPTS,
  answerWeatherQuestion,
  buildWeatherInsights,
} from '../../utils/recommendations'
import { GlassBadge } from '../ui/GlassBadge'
import { GlassButton } from '../ui/GlassButton'

interface MessageItem {
  id: string
  role: 'assistant' | 'user'
  text: string
}

interface WeatherAssistantDrawerProps {
  weather: CityWeatherPreview | null
  unit: TemperatureUnit
}

export function WeatherAssistantDrawer({
  weather,
  unit,
}: WeatherAssistantDrawerProps) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask anything about current conditions, clothing, rain timing, UV, or air quality — answers use your live Open-Meteo readings.',
    },
  ])

  const insights = weather ? buildWeatherInsights(weather, unit) : []

  const ask = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || !weather) return

    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    }
    const replyMsg: MessageItem = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: answerWeatherQuestion(trimmed, weather, unit),
    }

    setMessages((prev) => [...prev.slice(-6), userMsg, replyMsg])
    setInput('')
  }

  return (
    <>
      {/* Floating launcher button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Skyline Weather Assistant"
        className="liquid-glass-elevated fixed right-4 bottom-24 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--glass-border-strong)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-lg transition hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] lg:right-6 lg:bottom-6"
      >
        <Sparkles className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
        <span>Ask Skyline</span>
      </button>

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Skyline Weather Assistant"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass-elevated relative z-10 flex h-full w-full max-w-md flex-col p-5"
            >
              {/* Header */}
              <div className="mb-4 flex items-center justify-between border-b border-[var(--hairline)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)]">
                    <Sparkles className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      Skyline Assistant
                    </h2>
                    <p className="text-[11px] text-[var(--text-tertiary)]">
                      {weather ? `Live context: ${weather.city}` : 'Waiting for live data'}
                    </p>
                  </div>
                </div>

                <GlassButton
                  variant="ghost"
                  size="sm"
                  pill
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </GlassButton>
              </div>

              {/* Live smart recommendations */}
              {insights.length > 0 && (
                <div className="mb-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
                      Smart Recommendations
                    </span>
                    <GlassBadge tone="info">Local Engine</GlassBadge>
                  </div>
                  <div className="grid gap-2">
                    {insights.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-3.5 py-2.5 text-xs"
                      >
                        <p className="font-semibold text-[var(--text-primary)]">
                          {item.category}: {item.title}
                        </p>
                        <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick prompt chips */}
              <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto pb-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={!weather}
                    onClick={() => ask(prompt)}
                    className="shrink-0 cursor-pointer rounded-full border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--glass-border)] hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Conversation stream */}
              <div className="glass-scrollbar flex-1 space-y-2.5 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-8 border border-[var(--glass-border)] bg-[var(--glass-active-pill)] text-[var(--text-primary)]'
                        : 'mr-4 border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              {/* Input form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  ask(input)
                }}
                className="mt-4 flex items-center gap-2 border-t border-[var(--hairline)] pt-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={!weather}
                  placeholder={
                    weather
                      ? `Ask about ${weather.city}...`
                      : 'Loading weather data...'
                  }
                  className="flex-1 rounded-full border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-4 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--glass-border-strong)] focus:outline-none"
                />
                <GlassButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  pill
                  disabled={!weather || !input.trim()}
                  aria-label="Send question"
                  className="h-9 w-9 p-0"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </GlassButton>
              </form>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
