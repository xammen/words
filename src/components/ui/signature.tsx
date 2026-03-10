"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface SignatureProps {
  name: string
  className?: string
  delay?: number
  duration?: number
}

export function Signature({
  name,
  className,
  delay = 0,
  duration = 1.5,
}: SignatureProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.3 }}
      className={cn("relative inline-block", className)}
    >
      <svg
        viewBox="0 0 200 60"
        className="w-full h-auto"
        style={{ maxWidth: "200px" }}
      >
        <motion.text
          x="10"
          y="45"
          className="fill-current"
          style={{
            fontFamily: "'Brush Script MT', cursive",
            fontSize: "32px",
          }}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            delay,
            duration,
            ease: "easeInOut",
          }}
        >
          {name}
        </motion.text>
        <motion.path
          d="M 10 50 Q 100 55 190 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            delay: delay + duration * 0.7,
            duration: duration * 0.5,
            ease: "easeOut",
          }}
        />
      </svg>
    </motion.div>
  )
}
