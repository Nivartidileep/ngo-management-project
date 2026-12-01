import { useState, useEffect } from 'react'

// Keeps data in the browser so it stays after refresh
export function useLocal(key, init) {
  const [v, setV] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? init } catch { return init }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)) }, [key, v])
  return [v, setV]
}

export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN')

export const raisedFor = (program, donations) =>
  program.base + donations.filter(d => d.purpose === program.title).reduce((s, d) => s + Number(d.amount), 0)
