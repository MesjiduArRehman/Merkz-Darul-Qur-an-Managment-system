import type { ReactNode, ButtonHTMLAttributes } from 'react'

export function AppButton({ children, variant = 'primary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'icon' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}
