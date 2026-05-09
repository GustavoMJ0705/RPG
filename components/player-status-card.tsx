"use client"

import { useState } from "react"
import { Swords, Heart, Wind, Sparkles, Package, X, Coins } from "lucide-react"
import type { PlayerData } from "@/lib/types"

interface PlayerStatusCardProps {
  player: PlayerData
}

function StatBar({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) {
  const percent = Math.min((value / 100) * 100, 100)

  return (
    <div className="flex items-center gap-2">
      <div className={`shrink-0 ${color}`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
          <span className={`text-[10px] font-bold tabular-nums ${color}`}>{value}</span>
        </div>
        <div className="h-1 rounded-full bg-secondary overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              color.includes("cyan") ? "bg-neon-cyan shadow-[0_0_6px_oklch(0.8_0.15_195_/_0.5)]" :
              color.includes("red") ? "bg-neon-red shadow-[0_0_6px_oklch(0.65_0.22_25_/_0.5)]" :
              color.includes("green") ? "bg-emerald-400 shadow-[0_0_6px_oklch(0.7_0.17_160_/_0.5)]" :
              "bg-neon-gold shadow-[0_0_6px_oklch(0.85_0.17_85_/_0.5)]"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export function PlayerStatusCard({ player }: PlayerStatusCardProps) {
  const [showInventory, setShowInventory] = useState(false)

  return (
    <>
      <div
        className={`glass-panel rounded-xl p-3 transition-all duration-300 ${
          player.coinFlash ? "animate-coin-flash" : ""
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
              <span className="text-neon-cyan font-sans text-[10px] font-bold">
                P{player.id}
              </span>
            </div>
            <div>
              <h3 className="font-sans text-xs font-bold text-foreground tracking-wide">
                {player.name}
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                <Coins className="h-2.5 w-2.5 text-neon-gold" />
                <span className="text-neon-gold text-[10px] font-bold tabular-nums text-glow-gold">
                  {player.coins}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowInventory(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-md bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan text-[10px] uppercase tracking-wider font-bold hover:bg-neon-cyan/20 hover:border-neon-cyan/40 transition-all cursor-pointer"
          >
            <Package className="h-3 w-3" />
            <span className="hidden xl:inline">Inventory</span>
          </button>
        </div>

        <div className="space-y-2">
          <StatBar
            label="STR"
            value={player.stats.strength}
            icon={<Swords className="h-3 w-3" />}
            color="text-neon-red"
          />
          <StatBar
            label="PHY"
            value={player.stats.physique}
            icon={<Heart className="h-3 w-3" />}
            color="text-emerald-400"
          />
          <StatBar
            label="AGI"
            value={player.stats.agility}
            icon={<Wind className="h-3 w-3" />}
            color="text-neon-cyan"
          />
          <StatBar
            label="MGK"
            value={player.stats.magicPower}
            icon={<Sparkles className="h-3 w-3" />}
            color="text-neon-gold"
          />
        </div>
      </div>

      {showInventory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm">
          <div
            className="glass-panel rounded-xl p-5 w-full max-w-sm mx-4 animate-float-in border border-neon-cyan/30 shadow-[0_0_30px_oklch(0.8_0.15_195_/_0.15)]"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-neon-cyan" />
                <h3 className="font-sans text-sm font-bold tracking-wider text-neon-cyan text-glow-cyan">
                  {player.name}{"'s Inventory"}
                </h3>
              </div>
              <button
                onClick={() => setShowInventory(false)}
                className="p-1 rounded-md hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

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
              {player.inventory.length === 0 && (
                <div className="col-span-3 py-8 text-center">
                  <p className="text-muted-foreground text-xs">{"Empty inventory"}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
