import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  glass?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const Card: React.FC<CardProps> = ({
  children,
  hover = false,
  glass = false,
  padding = 'md',
  className,
  ...props
}) => {
  const baseClasses = 'rounded-xl border border-gray-200 dark:border-gray-700'
  
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  const glassClasses = glass 
    ? 'glass dark:glass-dark backdrop-blur-sm' 
    : 'bg-white dark:bg-gray-800 shadow-soft'

  const hoverClasses = hover 
    ? 'card-hover cursor-pointer' 
    : ''

  const classes = cn(
    baseClasses,
    glassClasses,
    paddingClasses[padding],
    hoverClasses,
    className
  )

  const CardComponent = hover ? motion.div : 'div'
  const motionProps = hover ? {
    whileHover: { y: -4 },
    transition: { duration: 0.2 }
  } : {}

  return (
    <CardComponent
      className={classes}
      {...motionProps}
      {...props}
    >
      {children}
    </CardComponent>
  )
}

export default Card