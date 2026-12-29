import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { GlassButton } from './GlassButton'

interface GlassModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
}

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: GlassModalProps) {
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="glass-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass-elevated liquid-glass-sheen relative z-10 w-full max-w-lg rounded-[28px] p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="glass-modal-title"
                  className="text-lg font-semibold tracking-tight text-[var(--text-primary)]"
                >
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {subtitle}
                  </p>
                )}
              </div>

              <GlassButton
                variant="ghost"
                size="sm"
                pill
                onClick={onClose}
                aria-label="Close dialog"
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </GlassButton>
            </div>

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
