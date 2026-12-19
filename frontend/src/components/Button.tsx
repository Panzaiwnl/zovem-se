import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'quiet'
}

export function Button({ variant = 'primary', type = 'button', className, ...props }: Props) {
  return <button type={type} className={`${styles.button} ${styles[variant]}${className ? ` ${className}` : ''}`} {...props} />
}
