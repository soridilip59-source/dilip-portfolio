import fs from 'fs/promises'
import path from 'path'
import { connectDB } from '@/lib/mongodb'
import PortfolioContent from '@/models/PortfolioContent'

const PORTFOLIO_PATH = path.join(process.cwd(), 'src', 'data', 'portfolio.json')

export async function readLocalPortfolio() {
  try {
    const raw = await fs.readFile(PORTFOLIO_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

export async function writeLocalPortfolio(data) {
  await fs.writeFile(PORTFOLIO_PATH, JSON.stringify(data, null, 2), 'utf-8')
  return data
}

export async function getPortfolioData() {
  try {
    const db = await connectDB()
    if (db) {
      let doc = await PortfolioContent.findOne({ key: 'main' }).lean()
      if (!doc) {
        const seed = await readLocalPortfolio()
        doc = await PortfolioContent.create({ key: 'main', data: seed })
      }
      return { data: doc.data, storage: 'mongodb' }
    }
  } catch (err) {
    console.error('MongoDB getPortfolioData error:', err)
  }

  const localData = await readLocalPortfolio()
  return { data: localData, storage: 'local' }
}
