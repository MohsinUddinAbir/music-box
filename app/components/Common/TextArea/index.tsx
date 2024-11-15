import React, { useState } from 'react'
import cn from 'classnames'
import styles from './TextArea.module.sass'

interface PageProps extends React.InputHTMLAttributes<HTMLTextAreaElement> {
  className?: string
  label?: string
  rows?: number
}

const TextArea = ({ className, label, rows = 3, ...props }: PageProps) => {
  return (
    <div className={cn(styles.field, className)}>
      {label && <div className={styles.label}>{label}</div>}
      <div className={styles.wrap}>
        <textarea className={styles.textarea} rows={rows} {...props} />
      </div>
    </div>
  )
}

export default TextArea
