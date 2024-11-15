import React from 'react'
import cn from 'classnames'
import styles from './Loader.module.sass'

type PageProps = {
  className?: string
  color?: string
}

const Loader = ({ className, color }: PageProps) => {
  return (
    <div
      className={cn(styles.loader, className, {
        [styles.loaderWhite]: color === 'white',
      })}
    ></div>
  )
}

export default Loader
