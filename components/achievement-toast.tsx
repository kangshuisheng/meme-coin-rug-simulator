"use client"

import { useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy } from "lucide-react"
import type { Achievement } from "@/hooks/use-achievements"

interface AchievementToastProps {
  achievements: Achievement[]
  onClose: () => void
}

export function AchievementToast({ achievements, onClose }: AchievementToastProps) {
  useEffect(() => {
    if (achievements.length > 0) {
      const timer = setTimeout(() => {
        onClose()
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [achievements, onClose])

  const getRarityColor = (rarity: Achievement["rarity"]) => {
    switch (rarity) {
      case "common":
        return "border-muted-foreground"
      case "rare":
        return "border-chart-2"
      case "epic":
        return "border-chart-4"
      case "legendary":
        return "border-chart-1"
      default:
        return "border-border"
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm pointer-events-none">
      <AnimatePresence>
        {achievements.map((achievement) => (
          <motion.div
            key={achievement.id}
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="pointer-events-auto"
          >
            <Card className={`bg-card border-2 ${getRarityColor(achievement.rarity)} p-4 pixel-border-glow`}>
              <div className="flex items-start gap-3">
                <div className="text-3xl">{achievement.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-4 h-4 text-primary" />
                    <span className="font-bold text-primary text-sm">Achievement Unlocked!</span>
                  </div>
                  <h4 className="font-bold text-foreground mb-1">{achievement.name}</h4>
                  <p className="text-xs text-muted-foreground mb-2">{achievement.description}</p>
                  <Badge variant="outline" className="text-xs">
                    {achievement.rarity.toUpperCase()}
                  </Badge>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
