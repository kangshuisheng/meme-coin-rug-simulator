"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Share2, Home, RotateCcw, Trophy, TrendingDown, Rocket } from "lucide-react"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"
import { getRugCount, getAchievements, type CoinData, type RugMessage } from "@/lib/coin-data"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface ShareTemplate {
  id: number
  type: "self-deprecating" | "motivational" | "humorous" | "dramatic"
  template: string
}
// Rug 情况分享模板
const RUG_SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: 1,
    type: "self-deprecating",
    template: "我在 {coin} 上被 rug 了 {loss}%！我是专业韭菜 {achievement} 🎮💸 #MemeRugSim #CryptoTherapy",
  },
  {
    id: 2,
    type: "motivational",
    template: "又一次 rug pull 经历！{coin} 让我学到：永远 DYOR！{achievement} 💪 #MemeRugSim #CryptoTherapy",
  },
  {
    id: 3,
    type: "humorous",
    template: "{coin} 教会我什么叫'买在山顶'！{achievement} 😂 你能活更久吗？ #MemeRugSim #CryptoTherapy",
  },
  {
    id: 4,
    type: "dramatic",
    template: "💀 {coin} RUG PULL 惨案！损失 {loss}%！{achievement} 这就是 meme 币的真相... #MemeRugSim #CryptoTherapy",
  },
]

// Moon 情况分享模板（正向文案）
const MOON_SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: 101,
    type: "self-deprecating",
    template: "没想到！{coin} 直接起飞到 +{gain}%！不是我厉害，是天选之人 {achievement} 🚀🌕 #MemeRugSim #CryptoTherapy",
  },
  {
    id: 102,
    type: "motivational",
    template: "坚持住就有奇迹！{coin} 最终暴涨 +{gain}%！{achievement} 💪🚀 #MemeRugSim #CryptoTherapy",
  },
  {
    id: 103,
    type: "humorous",
    template: "{coin} 今天不拉我进群，直接拉我上月球！盈利 +{gain}%！{achievement} 😂🌕 #MemeRugSim #CryptoTherapy",
  },
  {
    id: 104,
    type: "dramatic",
    template: "⚡ TO THE MOON! {coin} 最终飙升 +{gain}%！{achievement} 这就是命！#MemeRugSim #CryptoTherapy",
  },
]

export default function ResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<{
    coin: CoinData
    message: RugMessage
    priceHistory: number[]
  } | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<ShareTemplate | null>(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [rugCount, setRugCount] = useState(0)
  const [achievements, setAchievements] = useState<string[]>([])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedResult = localStorage.getItem("lastResult")
      if (storedResult) {
        const parsed = JSON.parse(storedResult)
        setResult(parsed)
        // 根据结果类型设置默认分享模板
        const templates = parsed.message.type === "rug" ? RUG_SHARE_TEMPLATES : MOON_SHARE_TEMPLATES
        setSelectedTemplate(templates[0])
      } else {
        router.push("/")
      }
      setRugCount(getRugCount())
      setAchievements(getAchievements())

      // Show share modal after 2 seconds (FOMO for 2x pool)
      setTimeout(() => {
        setShowShareModal(true)
      }, 2000)
    }
  }, [router])

  if (!result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 pixel-pulse">Loading...</div>
        </div>
      </div>
    )
  }

  const maxPrice = Math.max(...result.priceHistory)
  const finalPrice = result.priceHistory[result.priceHistory.length - 1]
  const lossPercentage = ((maxPrice - finalPrice) / maxPrice) * 100
  const gainPercentage = (finalPrice - 1) * 100

  const chartData = {
    labels: result.priceHistory.map((_, i) => i.toString()),
    datasets: [
      {
        label: "Price",
        data: result.priceHistory,
        borderColor: result.message.type === "rug" ? "rgb(239, 68, 68)" : "rgb(34, 197, 94)",
        backgroundColor: result.message.type === "rug" ? "rgba(239, 68, 68, 0.1)" : "rgba(34, 197, 94, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 3,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: result.message.type === "rug" ? "rgb(239, 68, 68)" : "rgb(34, 197, 94)",
        borderWidth: 2,
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        display: true,
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
        ticks: {
          color: "#888",
          callback: (value: any) => `${value}x`,
        },
      },
    },
  }

  const generateShareText = (template: ShareTemplate) => {
    return template.template
      .replace("{coin}", result.coin.symbol)
      .replace("{loss}", Math.max(0, lossPercentage).toFixed(0))
      .replace("{gain}", Math.max(0, gainPercentage).toFixed(0))
      .replace("{achievement}", result.message.achievement)
  }

  const handleShare = (template: ShareTemplate) => {
    const shareText = encodeURIComponent(generateShareText(template))
    const url = encodeURIComponent(window.location.origin)
    window.open(`https://x.com/intent/tweet?text=${shareText}&url=${url}`, "_blank")

    // Mark as shared for 2x pool bonus
    if (typeof window !== "undefined") {
      localStorage.setItem("hasShared", "true")
    }
    setShowShareModal(false)
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
          <h1 className="text-3xl md:text-5xl font-bold text-primary mb-2">
            {result.message.type === "rug" ? "RUG PULL!" : "TO THE MOON!"}
          </h1>
          <p className="text-lg text-muted-foreground">
            {result.coin.emoji} {result.coin.symbol} - {result.coin.name}
          </p>
        </motion.div>

        {/* Stats Cards */}
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }}>
            <Card className="bg-card border-2 border-border p-6 text-center">
              <div className="text-4xl font-bold text-primary mb-2">{maxPrice.toFixed(2)}x</div>
              <div className="text-sm text-muted-foreground">Peak Price</div>
            </Card>
          </motion.div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }}>
            <Card className="bg-card border-2 border-border p-6 text-center">
              {result.message.type === "rug" ? (
                <>
                  <div className="text-4xl font-bold text-destructive mb-2">-{lossPercentage.toFixed(0)}%</div>
                  <div className="text-sm text-muted-foreground">Total Loss</div>
                </>
              ) : (
                <>
                  <div className="text-4xl font-bold text-primary mb-2">+{Math.max(0, gainPercentage).toFixed(0)}%</div>
                  <div className="text-sm text-muted-foreground">Total Gain</div>
                </>
              )}
            </Card>
          </motion.div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}>
            <Card className="bg-card border-2 border-border p-6 text-center">
              <div className="text-4xl font-bold text-accent mb-2">{rugCount}</div>
              <div className="text-sm text-muted-foreground">Total Rugs</div>
            </Card>
          </motion.div>
        </div>

        {/* Price Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <Card className="bg-card border-2 border-border p-6 mb-8">
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              {result.message.type === "rug" ? (
                <TrendingDown className="w-6 h-6" />
              ) : (
                <Rocket className="w-6 h-6" />
              )}
              Price History
            </h3>
            <div className="h-64">
              <Line data={chartData} options={chartOptions} />
            </div>
          </Card>
        </motion.div>

        {/* Achievement */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <Card className="bg-card border-2 border-primary p-6 mb-8 pixel-border-glow">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-primary mb-4">Achievement Unlocked!</h3>
              <div className="text-6xl mb-4">{result.message.achievement}</div>
              <p className="text-lg text-foreground">{result.message.text}</p>
            </div>
          </Card>
        </motion.div>

        {/* All Achievements */}
        {achievements.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <Card className="bg-card border-2 border-border p-6 mb-8">
              <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Trophy className="w-6 h-6" />
                Your Achievements ({achievements.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {achievements.map((achievement, index) => (
                  <Badge key={index} variant="outline" className="text-sm border-accent bg-accent/10">
                    {achievement}
                  </Badge>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Share Templates */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          <Card className="bg-card border-2 border-border p-6 mb-8">
            <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Share2 className="w-6 h-6" />
              {result.message.type === "rug" ? "Share Your Pain" : "Share Your Glory"}
            </h3>
            <div className="space-y-3">
              {(result.message.type === "rug" ? RUG_SHARE_TEMPLATES : MOON_SHARE_TEMPLATES).map((template) => (
                <div
                  key={template.id}
                  className={`p-4 border-2 rounded cursor-pointer transition-all ${
                    (selectedTemplate?.id ?? -1) === template.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <Badge variant="outline" className="mb-2 text-xs">
                        {template.type}
                      </Badge>
                      <p className="text-sm text-foreground">{generateShareText(template)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button
              onClick={() => selectedTemplate && handleShare(selectedTemplate)}
              className="w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90 pixel-pulse"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share to X (Twitter)
            </Button>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex gap-4 flex-wrap">
          <Button onClick={() => router.push("/simulator")} className="flex-1 bg-primary text-primary-foreground">
            <RotateCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Button onClick={() => router.push("/")} variant="outline" className="flex-1">
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </div>

      {/* FOMO Share Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent className="bg-card border-2 border-primary pixel-border-glow max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-center text-primary">
              {result.message.type === "rug" ? "分享你的韭菜经历！" : "分享你的神操作！"}
            </DialogTitle>
            <DialogDescription className="text-center text-lg pt-4">
              {result.message.type === "rug"
                ? '把你的惨痛经历分享到 X，让更多人见证你的"投资智慧"！'
                : '把你的起飞经历分享到 X，让更多人见证你的"天选之力"！'}
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6 space-y-4">
            <div className="text-center text-sm text-muted-foreground">
              <p>分享可解锁隐藏成就 🏆</p>
              <p className="text-xs mt-2 opacity-75">
                {result.message.type === "rug" ? "（虽然不能帮你回本，但能让你看起来很懂）" : "（不一定能复制，但绝对能拉满幸运值）"}
              </p>
            </div>
            <Button
              onClick={() => selectedTemplate && handleShare(selectedTemplate)}
              className="w-full bg-primary text-primary-foreground pixel-pulse"
            >
              <Share2 className="w-4 h-4 mr-2" />
              分享到 X
            </Button>
            <Button onClick={() => setShowShareModal(false)} variant="ghost" className="w-full">
              算了，丢不起这人
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
