
import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

type ButtonProps = {
  variant?: 'primary' | 'dark' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
} & HTMLMotionProps<'button'>;

const Button: React.FunctionComponent<ButtonProps> = ({ variant = 'primary', size = 'md', children, className = '', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow/50';
  
  const sizeClasses = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-5 py-3 text-base',
      lg: 'px-6 py-4 text-base'
  };

  let variantClasses = '';
  switch(variant) {
      case 'primary':
          variantClasses = 'bg-brand-yellow text-slate-900 hover:brightness-95 shadow-sm';
          break;
      case 'dark':
          variantClasses = 'bg-slate-900 text-white hover:bg-slate-800';
          break;
      case 'outline':
          variantClasses = 'bg-white text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-200 hover:ring-slate-300';
          break;
  }
  
  const finalClassName = `${baseClasses} ${sizeClasses[size]} ${variantClasses} ${className}`;

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={finalClassName}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;