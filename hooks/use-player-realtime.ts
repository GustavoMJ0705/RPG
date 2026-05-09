"use client"

import { useEffect, useState, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  type DbPlayer,
  type DbScenarioLog,
  type PlayerData,
  type LogEntry,
  dbPlayerToPlayerData,
  dbLogToLogEntry,
} from "@/lib/types"

export function usePlayerRealtime(playerId: number) {
  const [player, setPlayer] = useState<PlayerData | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const supabaseRef = useRef(createClient())

  // Fetch initial data
  useEffect(() => {
    const supabase = supabaseRef.current

    async function fetchInitial() {
      const [playerRes, logsRes] = await Promise.all([
        supabase.from("players").select("*").eq("id", playerId).single(),
        supabase
          .from("scenario_logs")
          .select("*")
          .or(`target.eq.all,target.eq.${playerId}`)
          .order("created_at", { ascending: true }),
      ])

      if (playerRes.error || !playerRes.data) {
        setNotFound(true)
        setLoading(false)
        return
      }

      setPlayer(dbPlayerToPlayerData(playerRes.data as DbPlayer))

      if (logsRes.data) {
        setLogs((logsRes.data as DbScenarioLog[]).map(dbLogToLogEntry))
      }
      setLoading(false)
    }

    fetchInitial()
  }, [playerId])

  // Subscribe to realtime changes
  useEffect(() => {
    const supabase = supabaseRef.current

    const playerChannel = supabase
      .channel(`player-${playerId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "players",
          filter: `id=eq.${playerId}`,
        },
        (payload) => {
          const updated = dbPlayerToPlayerData(payload.new as DbPlayer)
          setPlayer((prev) => (prev ? { ...updated, coinFlash: true } : updated))
          setTimeout(() => {
            setPlayer((prev) => (prev ? { ...prev, coinFlash: false } : prev))
          }, 700)
        }
      )
      .subscribe()

    // Listen for new logs targeted to this player or all
    const logsChannel = supabase
      .channel(`logs-player-${playerId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "scenario_logs" },
        (payload) => {
          const newLog = payload.new as DbScenarioLog
          // Only show logs for this player or all players
          if (newLog.target === "all" || newLog.target === String(playerId)) {
            const entry = dbLogToLogEntry(newLog)
            setLogs((prev) => {
              if (prev.find((l) => l.id === entry.id)) return prev
              return [...prev, entry]
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(playerChannel)
      supabase.removeChannel(logsChannel)
    }
  }, [playerId])

  return { player, logs, loading, notFound }
}
