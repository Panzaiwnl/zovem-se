import { type ButtonHTMLAttributes, forwardRef } from 'react'
import styles from './Button.module.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'quiet'
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button({ variant = 'primary', type = 'button', className, ...props }, ref) {
  return <button ref={ref} type={type} className={`${styles.button} ${styles[variant]}${className ? ` ${className}` : ''}`} {...props} />
})
