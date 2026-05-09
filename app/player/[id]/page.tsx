"use client"

import { use, useRef, useEffect } from "react"
import { Eye, Loader2, AlertTriangle, Swords, Heart, Wind, Sparkles, Coins, Package, ScrollText } from "lucide-react"
import { usePlayerRealtime } from "@/hooks/use-player-realtime"
import type { LogEntry } from "@/lib/types"

function StatBlock({ label, value, icon, color, glowClass }: {
  label: string
  value: number
  icon: React.ReactNode
  color: string
  glowClass: string
}) {
  const percent = Math.min((value / 100) * 100, 100)
  return (
    <div className="glass-panel rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className={color}>{icon}</div>
        <span className={`text-xs font-bold uppercase tracking-widest ${color} ${glowClass}`}>{label}</span>
        <span className={`ml-auto text-lg font-sans font-bold tabular-nums ${color} ${glowClass}`}>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            color.includes("cyan") ? "bg-neon-cyan shadow-[0_0_8px_oklch(0.8_0.15_195_/_0.6)]" :
            color.includes("red") ? "bg-neon-red shadow-[0_0_8px_oklch(0.65_0.22_25_/_0.6)]" :
            color.includes("green") ? "bg-emerald-400 shadow-[0_0_8px_oklch(0.7_0.17_160_/_0.6)]" :
            "bg-neon-gold shadow-[0_0_8px_oklch(0.85_0.17_85_/_0.6)]"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

function PlayerLog({ logs }: { logs: LogEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  const getLogStyle = (type: LogEntry["type"]) => {
    switch (type) {
      case "system": return "text-neon-gold text-glow-gold"
      case "constellation": return "text-neon-cyan text-glow-cyan"
      case "scenario": return "text-neon-red text-glow-red"
    }
  }

  const getLogPrefix = (type: LogEntry["type"]) => {
    switch (type) {
      case "system": return "SYSTEM"
      case "constellation": return "CONSTELLATION"
      case "scenario": return "SCENARIO"
    }
  }

  return (
    <div className="glass-panel rounded-xl flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-glass-border shrink-0">
        <ScrollText className="h-4 w-4 text-neon-cyan" />
        <h2 className="font-sans text-xs font-bold tracking-widest uppercase text-neon-cyan text-glow-cyan">
          Scenario Feed
        </h2>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-neon-cyan animate-glow-pulse" />
          <span className="text-muted-foreground text-[10px]">LIVE</span>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-2 scrollbar-thin min-h-0"
      >
        {logs.map((log) => (
          <div key={log.id} className="animate-float-in">
            <div className="flex items-start gap-2">
              <span className="text-muted-foreground text-[10px] font-mono shrink-0 pt-0.5 tabular-nums">
                {log.timestamp}
              </span>
              <div className="min-w-0">
                <span className={`text-[10px] tracking-wider font-bold ${getLogStyle(log.type)}`}>
                  [{getLogPrefix(log.type)}]
                </span>
                <p className={`text-xs leading-relaxed mt-0.5 ${getLogStyle(log.type)} opacity-90`}>
                  {log.text}
                </p>
              </div>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="flex items-center justify-center h-32">
            <p className="text-muted-foreground text-xs">{"Awaiting scenario data..."}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const playerId = parseInt(id, 10)
  const { player, logs, loading, notFound } = usePlayerRealtime(playerId)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 text-neon-cyan animate-spin" />
          <p className="font-sans text-xs tracking-[0.3em] uppercase text-neon-cyan text-glow-cyan">
            Connecting to Star Stream...
          </p>
        </div>
      </div>
    )
  }

  if (notFound || !player) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <AlertTriangle className="h-8 w-8 text-neon-red" />
          <p className="font-sans text-sm tracking-[0.2em] uppercase text-neon-red text-glow-red">
            Player Not Found
          </p>
          <p className="text-muted-foreground text-xs">
            {"No incarnation with this ID exists in the Star Stream."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.2_0.05_220_/_0.3),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,oklch(0.15_0.04_85_/_0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22g%22%20width%3D%2260%22%20height%3D%2260%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Cpath%20d%3D%22M60%200H0v60%22%20fill%3D%22none%22%20stroke%3D%22rgba(100%2C180%2C255%2C0.03)%22%20stroke-width%3D%220.5%22%2F%3E%3C%2Fpattern%3E%3C%2Fdefs%3E%3Crect%20fill%3D%22url(%23g)%22%20width%3D%22100%25%22%20height%3D%22100%25%22%2F%3E%3C%2Fsvg%3E')] opacity-50" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-glass-border glass-panel">
          <div className="px-4 lg:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
                <Eye className="h-5 w-5 text-neon-cyan" />
              </div>
              <div>
                <h1 className="font-sans text-sm lg:text-base font-bold tracking-[0.2em] uppercase text-foreground">
                  {player.name}
                </h1>
                <p className="text-[10px] text-neon-cyan tracking-[0.3em] uppercase text-glow-cyan">
                  Incarnation Terminal
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg glass-panel-gold transition-all ${player.coinFlash ? "animate-coin-flash" : ""}`}>
              <Coins className="h-4 w-4 text-neon-gold" />
              <span className="font-sans text-sm font-bold tabular-nums text-neon-gold text-glow-gold">
                {player.coins}
              </span>
              <span className="text-[10px] text-neon-gold/60 uppercase tracking-wider">coins</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4 lg:p-6 flex flex-col lg:flex-row gap-4 lg:gap-6 h-[calc(100vh-57px)]">
          {/* Left: Player Stats + Inventory */}
          <div className="lg:w-[400px] shrink-0 flex flex-col gap-4 lg:overflow-y-auto scrollbar-thin">
            {/* Stats */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1 flex-1 bg-gradient-to-r from-neon-gold/40 to-transparent rounded-full" />
                <h2 className="font-sans text-xs font-bold tracking-[0.25em] uppercase text-neon-gold text-glow-gold shrink-0">
                  Attributes
                </h2>
                <div className="h-1 flex-1 bg-gradient-to-l from-neon-gold/40 to-transparent rounded-full" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <StatBlock
                  label="Strength"
                  value={player.stats.strength}
                  icon={<Swords className="h-4 w-4" />}
                  color="text-neon-red"
                  glowClass="text-glow-red"
                />
                <StatBlock
                  label="Physique"
                  value={player.stats.physique}
                  icon={<Heart className="h-4 w-4" />}
                  color="text-emerald-400"
                  glowClass=""
                />
                <StatBlock
                  label="Agility"
                  value={player.stats.agility}
                  icon={<Wind className="h-4 w-4" />}
                  color="text-neon-cyan"
                  glowClass="text-glow-cyan"
                />
                <StatBlock
                  label="Magic Power"
                  value={player.stats.magicPower}
                  icon={<Sparkles className="h-4 w-4" />}
                  color="text-neon-gold"
                  glowClass="text-glow-gold"
                />
              </div>
            </div>

            {/* Inventory */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1 flex-1 bg-gradient-to-r from-neon-cyan/40 to-transparent rounded-full" />
                <h2 className="font-sans text-xs font-bold tracking-[0.25em] uppercase text-neon-cyan text-glow-cyan shrink-0">
                  Inventory
                </h2>
                <div className="h-1 flex-1 bg-gradient-to-l from-neon-cyan/40 to-transparent rounded-full" />
              </div>
              <div className="glass-panel rounded-xl p-4">
                {player.inventory.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 py-6">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <p className="text-muted-foreground text-xs">{"Empty inventory"}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {player.inventory.map((item, i) => (
                      <div
                        key={i}
                        className="glass-panel rounded-lg p-2 flex flex-col items-center gap-1 border border-neon-cyan/15 hover:border-neon-cyan/40 transition-colors"
                      >
                        <div className="h-8 w-8 rounded-md bg-neon-cyan/10 flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-neon-cyan/70" />
                        </div>
                        <span className="text-[9px] text-center text-foreground leading-tight">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Scenario Feed */}
          <div className="flex-1 min-h-[300px] lg:min-h-0">
            <PlayerLog logs={logs} />
          </div>
        </main>
      </div>
    </div>
  )
}
