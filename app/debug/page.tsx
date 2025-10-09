"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function DebugPage() {
  const [data, setData] = useState<any>({})

  const loadData = () => {
    if (typeof window === "undefined") return

    const rugCount = localStorage.getItem("rugCount") || "0"
    const rugHistory = JSON.parse(localStorage.getItem("rugHistory") || "[]")
    const unlockedAchievements = JSON.parse(localStorage.getItem("unlockedAchievements") || "[]")
    const achievementData = JSON.parse(localStorage.getItem("achievementData") || "{}")
    const shareCount = localStorage.getItem("shareCount") || "0"
    const hasShared = localStorage.getItem("hasShared") || "false"

    setData({
      rugCount,
      rugHistory,
      unlockedAchievements,
      achievementData,
      shareCount,
      hasShared,
    })
  }

  useEffect(() => {
    loadData()
  }, [])

  const clearAll = () => {
    localStorage.removeItem("rugCount")
    localStorage.removeItem("rugHistory")
    localStorage.removeItem("unlockedAchievements")
    localStorage.removeItem("achievementData")
    localStorage.removeItem("shareCount")
    localStorage.removeItem("hasShared")
    loadData()
  }

  const testAchievement = () => {
    // 手动设置一些数据来测试
    localStorage.setItem("rugCount", "3")
    const testHistory = [
      { coin: { id: 1 }, message: { type: "rug" }, timestamp: Date.now() },
      { coin: { id: 2 }, message: { type: "rug" }, timestamp: Date.now() },
      { coin: { id: 3 }, message: { type: "moon" }, timestamp: Date.now() }
    ]
    localStorage.setItem("rugHistory", JSON.stringify(testHistory))
    alert("测试数据已设置: rugCount=3, rugHistory=3条记录")
    loadData()
  }

  const forceUnlockAchievement = () => {
    // 直接解锁一个成就来测试
    const testUnlocked = ["first_rug", "rug_5"]
    localStorage.setItem("unlockedAchievements", JSON.stringify(testUnlocked))
    localStorage.setItem("achievementData", JSON.stringify({
      "first_rug": { unlockedAt: Date.now() },
      "rug_5": { unlockedAt: Date.now() }
    }))
    alert("已强制解锁成就: first_rug, rug_5")
    loadData()
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Debug Page</h1>
        
        <div className="mb-4 space-x-2 flex flex-wrap gap-2">
          <Button onClick={loadData}>Refresh Data</Button>
          <Button onClick={testAchievement} variant="secondary">Test Achievement Data</Button>
          <Button onClick={forceUnlockAchievement} variant="default">Force Unlock Achievement</Button>
          <Button onClick={clearAll} variant="destructive">Clear All Data</Button>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="font-bold mb-2">Rug Count</h2>
            <pre>{data.rugCount}</pre>
          </Card>

          <Card className="p-4">
            <h2 className="font-bold mb-2">Rug History ({data.rugHistory?.length || 0} items)</h2>
            <pre className="text-sm overflow-auto max-h-40">
              {JSON.stringify(data.rugHistory?.slice(-3), null, 2)}
            </pre>
          </Card>

          <Card className="p-4">
            <h2 className="font-bold mb-2">Unlocked Achievements</h2>
            <pre>{JSON.stringify(data.unlockedAchievements, null, 2)}</pre>
          </Card>

          <Card className="p-4">
            <h2 className="font-bold mb-2">Achievement Data</h2>
            <pre>{JSON.stringify(data.achievementData, null, 2)}</pre>
          </Card>

          <Card className="p-4">
            <h2 className="font-bold mb-2">Share Info</h2>
            <p>Share Count: {data.shareCount}</p>
            <p>Has Shared: {data.hasShared}</p>
          </Card>
        </div>
      </div>
    </div>
  )
}