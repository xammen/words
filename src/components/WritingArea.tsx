import { motion } from 'framer-motion'
import { useRef, useEffect } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  disabled: boolean
}

export function WritingArea({ value, onChange, disabled }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  useEffect(() => {
    if (!disabled) textareaRef.current?.focus()
  }, [disabled])
  
  return (
    <motion.div 
      className="flex-1 p-4 md:p-8 relative min-h-[300px]"
      animate={{ opacity: disabled ? 0.5 : 1 }}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        placeholder={disabled ? "" : "Écrivez ici..."}
        className="w-full h-full bg-transparent text-white text-xl md:text-2xl lg:text-3xl leading-relaxed resize-none outline-none placeholder:text-zinc-600"
        style={{ caretColor: disabled ? 'transparent' : 'white' }}
      />
      
      {disabled && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <div className="text-2xl md:text-3xl lg:text-4xl text-white/50 text-center px-4">
            {value ? "Texte envoyé" : "En attente..."}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
