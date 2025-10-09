"use client"

import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Home, Trophy, Lock } from "lucide-react"
import { useAchievements } from "@/hooks/use-achievements"

export default function AchievementsPage() {
  const router = useRouter()
  const { achievements, getProgress, getRarityColor } = useAchievements()
  const progress = getProgress()

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-primary mb-2 pixel-pulse">Achievements</h1>
          <p className="text-xl text-muted-foreground mb-4">Collect them all!</p>
        </motion.div>

        {/* Progress Card */}
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-8">
          <Card className="bg-card border-2 border-primary p-6 pixel-border-glow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-bold text-foreground">Overall Progress</h3>
              </div>
              <div className="text-2xl font-bold text-primary">
                {progress.unlocked} / {progress.total}
              </div>
            </div>
            <Progress value={progress.percentage} className="h-4 pixel-border" />
            <div className="text-sm text-muted-foreground mt-2 text-center">
              {progress.percentage.toFixed(1)}% Complete
            </div>
          </Card>
        </motion.div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: index * 0.03, type: "spring" }}
            >
              <Card
                className={`
                  bg-card border-2 p-6 transition-all
                  ${achievement.unlocked ? `border-primary ${getRarityColor(achievement.rarity)}` : "border-border opacity-60"}
                  ${achievement.unlocked ? "hover:scale-105" : ""}
                `}
              >
                <div className="text-center">
                  <div className="text-5xl mb-3 relative">
                    {achievement.unlocked ? (
                      achievement.icon
                    ) : (
                      <div className="relative">
                        <span className="blur-sm">{achievement.icon}</span>
                        <Lock className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <h3
                    className={`text-lg font-bold mb-2 ${achievement.unlocked ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {achievement.unlocked ? achievement.name : "???"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {achievement.unlocked ? achievement.description : "Locked"}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-xs ${achievement.unlocked ? getRarityColor(achievement.rarity) : "text-muted-foreground"}`}
                  >
                    {achievement.rarity.toUpperCase()}
                  </Badge>
                  {achievement.unlocked && achievement.unlockedAt && (
                    <div className="text-xs text-muted-foreground mt-2">
                      Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Back Button */}
        <div className="flex justify-center">
          <Button onClick={() => router.push("/")} className="bg-primary text-primary-foreground">
            <Home className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  )
}
