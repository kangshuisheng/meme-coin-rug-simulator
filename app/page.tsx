"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

const MEME_COINS = [
  {
    id: 1,
    symbol: "$HODL",
    name: "HODL",
    emoji: "💎",
    color: "text-chart-4",
    rugChance: 85,
  },
  {
    id: 2,
    symbol: "$哈基米",
    name: "哈基米",
    emoji: "🐱",
    color: "text-chart-4",
    rugChance: 80,
  },
  {
    id: 3,
    symbol: "$人生",
    name: "XX人生",
    emoji: "🎭",
    color: "text-chart-4",
    rugChance: 75,
  },
  {
    id: 4,
    symbol: "$小区",
    name: "XX小区",
    emoji: "🏘️",
    color: "text-chart-4",
    rugChance: 60,
  },
  {
    id: 5,
    symbol: "$汽车",
    name: "XX汽车",
    emoji: "🚗",
    color: "text-chart-4",
    rugChance: 70,
  },
  {
    id: 6,
    symbol: "$思维",
    name: "XX思维",
    emoji: "💡",
    color: "text-chart-4",
    rugChance: 50,
  },
  {
    id: 7,
    symbol: "$AILU",
    name: "AILU",
    emoji: "🤖",
    color: "text-chart-4",
    rugChance: 82,
  },
  {
    id: 8,
    symbol: "$客服KK",
    name: "客服KK",
    emoji: "📞",
    color: "text-chart-4",
    rugChance: 90,
  },
  {
    id: 9,
    symbol: "$自行车",
    name: "XX自行车",
    emoji: "🚲",
    color: "text-chart-4",
    rugChance: 65,
  },
  {
    id: 10,
    symbol: "$财务自由",
    name: "财务自由",
    emoji: "💰",
    color: "text-chart-4",
    rugChance: 95,
  },
  {
    id: 11,
    symbol: "$钱包",
    name: "XX钱包",
    emoji: "👛",
    color: "text-chart-4",
    rugChance: 45,
  },
  {
    id: 12,
    symbol: "$格局",
    name: "XX格局",
    emoji: "🧠",
    color: "text-chart-4",
    rugChance: 88,
  },
  {
    id: 13,
    symbol: "$KKKHolder",
    name: "KKKHolder",
    emoji: "👑",
    color: "text-chart-4",
    rugChance: 92,
  },
  {
    id: 14,
    symbol: "$T4",
    name: "T4",
    emoji: "🚀",
    color: "text-chart-4",
    rugChance: 99,
  },
];

export default function HomePage() {
  const router = useRouter();
  const [hoveredCoin, setHoveredCoin] = useState<number | null>(null);

  // Check if user has shared before (localStorage)
  const checkSharedStatus = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hasShared") === "true";
    }
    return false;
  };

  const handleCoinSelect = (coin: (typeof MEME_COINS)[0]) => {
    // Store selected coin for simulator
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedCoin", JSON.stringify(coin));
    }
    router.push("/simulator");
  };

  const handleShare = () => {
    const shareText = encodeURIComponent(
      "我在玩最真实的韭菜模拟器！你能活多久？🎮💸 #MemeRugSim #CryptoTherapy"
    );
    window.open(
      `https://x.com/intent/tweet?text=${shareText}&url=${window.location.origin}`,
      "_blank"
    );
    if (typeof window !== "undefined") {
      localStorage.setItem("hasShared", "true");
    }
  };

  const hasShared = checkSharedStatus();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-primary mb-2 pixel-pulse">
          韭菜模拟器
        </h1>
        <p className="text-xl md:text-2xl text-foreground mb-4">
          {">"} Meme Coin Rug Simulator v1.0 {"<"}
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/achievements")}
            className="pixel-pulse"
          >
            <Trophy className="w-4 h-4 mr-1" />
            成就系统
          </Button>
        </div>
      </motion.div>

      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
        >
          {MEME_COINS.map((coin, index) => (
            <motion.div
              key={coin.id}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: index * 0.05, type: "spring" }}
              whileHover={{ scale: 1.05, y: -8 }}
              onHoverStart={() => setHoveredCoin(coin.id)}
              onHoverEnd={() => setHoveredCoin(null)}
            >
              <Card
                onClick={() => handleCoinSelect(coin)}
                className={`
                  bg-card border-2 cursor-pointer transition-all
                  ${
                    hoveredCoin === coin.id
                      ? "border-primary pixel-border-glow"
                      : "border-border"
                  }
                  hover:bg-card/80 p-6 text-center relative overflow-hidden
                `}
              >
                <div className="text-5xl mb-3 pixel-float">{coin.emoji}</div>
                <h3 className={`text-xl font-bold ${coin.color} mb-1`}>
                  {coin.symbol}
                </h3>
                <p className="text-sm text-foreground mb-2">{coin.name}</p>
                <div className="text-xs text-destructive font-bold">
                  Rug率: {coin.rugChance}%
                </div>
                {hoveredCoin === coin.id && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-primary/10 flex items-center justify-center"
                  >
                    <span className="text-primary font-bold text-lg">
                      单币A8！冲！
                    </span>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="max-w-2xl mx-auto mt-12 text-center"
      >
        <Card className="bg-card border-2 border-border p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">
            {">"} 游戏规则 {"<"}
          </h3>
          <div className="text-sm text-foreground/80 space-y-2 text-left">
            <p>• 选择一个 meme 币开始模拟</p>
            <p>• 体验真实的 pump & rug 过程</p>
            <p>• 80% 概率被 rug，收集成就徽章</p>
            <p>• 分享你的经历解锁隐藏成就 🏆</p>
            <p className="text-destructive font-bold">
              ⚠️ 纯娱乐项目，数据均为虚构
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
