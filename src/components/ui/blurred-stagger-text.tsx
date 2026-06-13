"use client" 

import * as React from "react"
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";
 
export const BlurredStagger = ({
  text = "we love hextaui.com ❤️",
  className,
}: {
  text: string;
  className?: string;
}) => {
  const headingText = text;
 
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.015,
      },
    },
  };
 
  const letterAnimation = {
    hidden: {
      opacity: 0,
      filter: "blur(10px)",
    },
    show: {
      opacity: 1,
      filter: "blur(0px)",
    },
  };
 
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.p
        variants={container}
        initial="hidden"
        animate="show"
        className="inline-block"
      >
        {headingText.split("").map((char, index) => (
          <motion.span
            key={index}
            variants={letterAnimation}
            transition={{ duration: 0.3 }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.p>
    </div>
  );
};
