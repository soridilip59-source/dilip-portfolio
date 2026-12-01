import fs from 'fs/promises'
import path from 'path'

const SETTINGS_PATH = path.join(process.cwd(), 'src', 'data', 'settings.json')

const DEFAULT_SETTINGS = {
  heroVideoUrl: '',
  heroVideoOpacity: 0.25,
}

export async function readSettings() {
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf-8')
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export async function writeSettings(settings) {
  const next = {
    heroVideoUrl: settings.heroVideoUrl ?? '',
    heroVideoOpacity: Number(settings.heroVideoOpacity ?? 0.25),
  }
  await fs.writeFile(SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf-8')
  return next
}
