import React from 'react'
import cn from 'classnames'
import styles from './Select.module.sass'

type PageProps = {
  className: string
  options: Array<string>
  selectedOptions: Array<string>
  handleSelectOption: (value: string) => void
}

const MultiSelect = ({
  className,
  options,
  selectedOptions,
  handleSelectOption,
}: PageProps) => {
  return (
    <div className={cn(className, styles.cards)}>
      {options &&
        Object.entries(options).map(([key, value], index) => (
          <div
            className={cn(
              styles.card,
              selectedOptions.includes(value) ? styles.active : ''
            )}
            key={index}
            onClick={() => handleSelectOption(value)}
          >
            <div className={styles.subtitle}>{value}</div>
          </div>
        ))}
    </div>
  )
}

export default MultiSelect
