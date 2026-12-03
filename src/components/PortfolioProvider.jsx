'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import initialPortfolio from '@/data/portfolio.json'

const PortfolioContext = createContext(initialPortfolio)

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(initialPortfolio)

  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.portfolio) {
          setPortfolio((prev) => ({ ...prev, ...data.portfolio }))
        }
      })
      .catch(() => {})
  }, [])

  return (
    <PortfolioContext.Provider value={portfolio}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  return useContext(PortfolioContext)
}
