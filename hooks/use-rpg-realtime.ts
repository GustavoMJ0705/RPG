"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  type DbPlayer,
  type DbScenarioLog,
  type PlayerData,
  type LogEntry,
  dbPlayerToPlayerData,
  dbLogToLogEntry,
} from "@/lib/types"

export function useRpgRealtime() {
  const [players, setPlayers] = useState<PlayerData[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const supabaseRef = useRef(createClient())

  // Fetch initial data
  useEffect(() => {
    const supabase = supabaseRef.current

    async function fetchInitial() {
      const [playersRes, logsRes] = await Promise.all([
        supabase.from("players").select("*").order("id", { ascending: true }),
        supabase.from("scenario_logs").select("*").order("created_at", { ascending: true }),
      ])

      if (playersRes.data) {
        setPlayers((playersRes.data as DbPlayer[]).map(dbPlayerToPlayerData))
      }
      if (logsRes.data) {
        setLogs((logsRes.data as DbScenarioLog[]).map(dbLogToLogEntry))
      }
      setLoading(false)
    }

    fetchInitial()
  }, [])

  // Subscribe to realtime changes
  useEffect(() => {
    const supabase = supabaseRef.current

    const playersChannel = supabase
      .channel("players-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "players" },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updated = dbPlayerToPlayerData(payload.new as DbPlayer)
            setPlayers((prev) =>
              prev.map((p) => (p.id === updated.id ? { ...updated, coinFlash: true } : p))
            )
            // Reset flash after animation
            setTimeout(() => {
              setPlayers((prev) =>
                prev.map((p) => (p.id === updated.id ? { ...p, coinFlash: false } : p))
              )
            }, 700)
          } else if (payload.eventType === "INSERT") {
            const newPlayer = dbPlayerToPlayerData(payload.new as DbPlayer)
            setPlayers((prev) => {
              if (prev.find((p) => p.id === newPlayer.id)) return prev
              return [...prev, newPlayer]
            })
          } else if (payload.eventType === "DELETE") {
            const oldId = (payload.old as { id: number }).id
            setPlayers((prev) => prev.filter((p) => p.id !== oldId))
          }
        }
      )
      .subscribe()

    const logsChannel = supabase
      .channel("logs-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "scenario_logs" },
        (payload) => {
          const newLog = dbLogToLogEntry(payload.new as DbScenarioLog)
          setLogs((prev) => {
            if (prev.find((l) => l.id === newLog.id)) return prev
            return [...prev, newLog]
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(playersChannel)
      supabase.removeChannel(logsChannel)
    }
  }, [])

  // GM actions: send message (inserts into scenario_logs AND updates Supabase)
  const sendMessage = useCallback(
    async (message: string, target: string, type: "system" | "constellation" | "scenario") => {
      const supabase = supabaseRef.current
      const now = new Date()
      const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`

      const targetLabel = target === "all"
        ? "All Players"
        : players.find((p) => String(p.id) === target)?.name ?? `Player ${target}`

      const prefix =
        type === "constellation"
          ? `[Constellation Message to ${targetLabel}]`
          : type === "scenario"
          ? `[Scenario Update for ${targetLabel}]`
          : `[System Broadcast to ${targetLabel}]`

      await supabase.from("scenario_logs").insert({
        text: `${prefix} ${message}`,
        type,
        target,
        timestamp,
      })
    },
    [players]
  )

  // GM actions: award coins
  const awardCoins = useCallback(
    async (playerId: number, amount: number) => {
      const supabase = supabaseRef.current
      const player = players.find((p) => p.id === playerId)
      if (!player) return

      const now = new Date()
      const timestamp = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`

      // Update coins in DB
      await supabase
        .from("players")
        .update({ coins: player.coins + amount, updated_at: new Date().toISOString() })
        .eq("id", playerId)

      // Log it
      await supabase.from("scenario_logs").insert({
        text: `${amount} coins awarded to ${player.name}.`,
        type: "system" as const,
        target: String(playerId),
        timestamp,
      })
    },
    [players]
  )

  return { players, logs, loading, sendMessage, awardCoins }
}
