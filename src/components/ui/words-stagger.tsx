"use client"

import { motion, type Variants } from "framer-motion"
import { cn } from "@/lib/utils"

interface WordsStaggerProps {
  text: string
  className?: string
  wordClassName?: string
  delay?: number
  staggerDelay?: number
  duration?: number
}

const wordVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    filter: "blur(8px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
  },
}

export function WordsStagger({
  text,
  className,
  wordClassName,
  delay = 0,
  staggerDelay = 0.05,
  duration = 0.4,
}: WordsStaggerProps) {
  const words = text.split(" ")

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      className={cn("flex flex-wrap", className)}
    >
      {words.map((word, index) => (
        <motion.span
          key={index}
          variants={wordVariants}
          transition={{ duration, ease: "easeOut" }}
          className={cn("mr-2 inline-block", wordClassName)}
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  )
}
