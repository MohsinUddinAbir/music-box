import Link from 'next/link'
import React from 'react'

type PageProps = {
  children: React.ReactNode
  href: string
  onClick?: () => void
  className?: string
}

function AppLink({ href, className, children, onClick }: PageProps) {
  const hrefPath = href?.startsWith('http')

  return (
    <Link
      href={href}
      className={className}
      rel={hrefPath ? 'noopener noreferrer' : ''}
      target={hrefPath ? '_blank' : '_self'}
      passHref
      aria-hidden="true"
      onClick={onClick}
    >
      {children}
    </Link>
  )
}

export default AppLink
