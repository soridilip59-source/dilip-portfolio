import fs from 'fs/promises'
import path from 'path'

const DATA_PATH = path.join(process.cwd(), 'src', 'data', 'projects.json')

export async function readProjects() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export async function writeProjects(projects) {
  await fs.writeFile(DATA_PATH, JSON.stringify(projects, null, 2), 'utf-8')
}
