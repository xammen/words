"use client"

import { motion, type Variants } from "framer-motion"
import { cn } from "@/lib/utils"

interface BlurRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
}

const blurVariants: Variants = {
  hidden: {
    filter: "blur(10px)",
    opacity: 0,
  },
  visible: {
    filter: "blur(0px)",
    opacity: 1,
  },
}

export function BlurReveal({
  children,
  className,
  delay = 0,
  duration = 0.5,
}: BlurRevealProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={blurVariants}
      transition={{
        duration,
        delay,
        ease: "easeOut",
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}
