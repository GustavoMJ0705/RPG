export interface DbPlayer {
  id: number
  name: string
  coins: number
  strength: number
  physique: number
  agility: number
  magic_power: number
  inventory: string[]
  created_at: string
  updated_at: string
}

export interface DbScenarioLog {
  id: number
  text: string
  type: "system" | "constellation" | "scenario"
  target: string
  timestamp: string
  created_at: string
}

export interface PlayerData {
  id: number
  name: string
  coins: number
  stats: {
    strength: number
    physique: number
    agility: number
    magicPower: number
  }
  inventory: string[]
  coinFlash: boolean
}

export interface LogEntry {
  id: string
  text: string
  type: "system" | "constellation" | "scenario"
  target: string
  timestamp: string
}

export function dbPlayerToPlayerData(p: DbPlayer): PlayerData {
  return {
    id: p.id,
    name: p.name,
    coins: p.coins,
    stats: {
      strength: p.strength,
      physique: p.physique,
      agility: p.agility,
      magicPower: p.magic_power,
    },
    inventory: p.inventory ?? [],
    coinFlash: false,
  }
}

export function dbLogToLogEntry(l: DbScenarioLog): LogEntry {
  return {
    id: String(l.id),
    text: l.text,
    type: l.type,
    target: l.target,
    timestamp: l.timestamp,
  }
}
