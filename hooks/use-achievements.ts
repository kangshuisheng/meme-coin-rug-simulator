"use client";

import { useState, useEffect } from "react";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
  rarity: "common" | "rare" | "epic" | "legendary";
}

const ALL_ACHIEVEMENTS: Omit<Achievement, "unlocked" | "unlockedAt">[] = [
  {
    id: "first_rug",
    name: "First Blood",
    description: "Get rugged for the first time",
    icon: "💀",
    rarity: "common",
  },
  {
    id: "rug_5",
    name: "Veteran Victim",
    description: "Get rugged 5 times",
    icon: "🎖️",
    rarity: "common",
  },
  {
    id: "rug_10",
    name: "Professional Bagholder",
    description: "Get rugged 10 times",
    icon: "💼",
    rarity: "rare",
  },
  {
    id: "rug_25",
    name: "Rug Connoisseur",
    description: "Get rugged 25 times",
    icon: "🎩",
    rarity: "epic",
  },
  {
    id: "rug_50",
    name: "Legendary Loser",
    description: "Get rugged 50 times",
    icon: "👑",
    rarity: "legendary",
  },
  {
    id: "first_moon",
    name: "Lucky Charm",
    description: "Successfully moon for the first time",
    icon: "🍀",
    rarity: "rare",
  },
  {
    id: "moon_5",
    name: "Moon Walker",
    description: "Successfully moon 5 times",
    icon: "🌙",
    rarity: "epic",
  },
  {
    id: "share_first",
    name: "Social Butterfly",
    description: "Share your first rug on X",
    icon: "🦋",
    rarity: "common",
  },
  {
    id: "share_5",
    name: "Influencer",
    description: "Share 5 times on X",
    icon: "📱",
    rarity: "rare",
  },
  {
    id: "max_loss",
    name: "Total Destruction",
    description: "Lose 95%+ in a single rug",
    icon: "💥",
    rarity: "epic",
  },
  {
    id: "quick_rug",
    name: "Speed Runner",
    description: "Get rugged in under 10 seconds",
    icon: "⚡",
    rarity: "rare",
  },
  {
    id: "all_coins",
    name: "Coin Collector",
    description: "Try all available coins",
    icon: "🪙",
    rarity: "epic",
  },
  {
    id: "night_owl",
    name: "Night Owl",
    description: "Get rugged between 2-4 AM",
    icon: "🦉",
    rarity: "rare",
  },
  {
    id: "weekend_warrior",
    name: "Weekend Warrior",
    description: "Get rugged on a weekend",
    icon: "🎮",
    rarity: "common",
  },
  {
    id: "unlock_hidden",
    name: "Secret Finder",
    description: "Unlock hidden coins by sharing",
    icon: "🔓",
    rarity: "rare",
  },
];

export function useAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement[]>([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = () => {
    if (typeof window === "undefined") return;

    const unlockedIds = JSON.parse(
      localStorage.getItem("unlockedAchievements") || "[]"
    );
    const unlockedData = JSON.parse(
      localStorage.getItem("achievementData") || "{}"
    );

    const loadedAchievements = ALL_ACHIEVEMENTS.map((achievement) => ({
      ...achievement,
      unlocked: unlockedIds.includes(achievement.id),
      unlockedAt: unlockedData[achievement.id]?.unlockedAt,
    }));

    setAchievements(loadedAchievements);
  };

  const checkAndUnlockAchievements = () => {
    if (typeof window === "undefined") return [];

    const rugCount = Number.parseInt(localStorage.getItem("rugCount") || "0");
    const rugHistory = JSON.parse(localStorage.getItem("rugHistory") || "[]");
    const shareCount = Number.parseInt(
      localStorage.getItem("shareCount") || "0"
    );
    const hasShared = localStorage.getItem("hasShared") === "true";
    const triedCoins = new Set(rugHistory.map((h: any) => h.coin.id));

    const unlockedIds = JSON.parse(
      localStorage.getItem("unlockedAchievements") || "[]"
    );
    const newUnlocks: Achievement[] = [];

    const checkAchievement = (id: string, condition: boolean) => {
      if (condition && !unlockedIds.includes(id)) {
        const achievement = ALL_ACHIEVEMENTS.find((a) => a.id === id);
        if (achievement) {
          unlockedIds.push(id);
          const fullAchievement = {
            ...achievement,
            unlocked: true,
            unlockedAt: Date.now(),
          };
          newUnlocks.push(fullAchievement);

          // Save unlock data
          const achievementData = JSON.parse(
            localStorage.getItem("achievementData") || "{}"
          );
          achievementData[id] = { unlockedAt: Date.now() };
          localStorage.setItem(
            "achievementData",
            JSON.stringify(achievementData)
          );
        }
      }
    };

    // Check rug count achievements
    checkAchievement("first_rug", rugCount >= 1);
    checkAchievement("rug_5", rugCount >= 5);
    checkAchievement("rug_10", rugCount >= 10);
    checkAchievement("rug_25", rugCount >= 25);
    checkAchievement("rug_50", rugCount >= 50);

    // Check moon achievements
    const moonCount = rugHistory.filter(
      (h: any) => h.message.type === "moon"
    ).length;
    checkAchievement("first_moon", moonCount >= 1);
    checkAchievement("moon_5", moonCount >= 5);

    // Check share achievements
    checkAchievement("share_first", shareCount >= 1);
    checkAchievement("share_5", shareCount >= 5);
    checkAchievement("unlock_hidden", hasShared);

    // Check special achievements
    const lastRug = rugHistory[rugHistory.length - 1];
    if (lastRug) {
      const maxPrice = Math.max(...(lastRug.priceHistory || [1]));
      const finalPrice =
        lastRug.priceHistory?.[lastRug.priceHistory.length - 1] || 1;
      const lossPercentage = ((maxPrice - finalPrice) / maxPrice) * 100;
      checkAchievement("max_loss", lossPercentage >= 95);
    }

    // Check coin collector
    checkAchievement("all_coins", triedCoins.size >= 14);

    // Check time-based achievements
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    checkAchievement("night_owl", hour >= 2 && hour < 4);
    checkAchievement("weekend_warrior", day === 0 || day === 6);

    // Save unlocked achievements
    localStorage.setItem("unlockedAchievements", JSON.stringify(unlockedIds));

    if (newUnlocks.length > 0) {
      setNewlyUnlocked(newUnlocks);
    }

    // Always reload achievements to ensure consistency
    loadAchievements();

    return newUnlocks;
  };

  const getProgress = () => {
    const unlocked = achievements.filter((a) => a.unlocked).length;
    const total = achievements.length;
    return { unlocked, total, percentage: (unlocked / total) * 100 };
  };

  const getRarityColor = (rarity: Achievement["rarity"]) => {
    switch (rarity) {
      case "common":
        return "text-muted-foreground";
      case "rare":
        return "text-chart-2";
      case "epic":
        return "text-chart-4";
      case "legendary":
        return "text-chart-1";
      default:
        return "text-foreground";
    }
  };

  return {
    achievements,
    newlyUnlocked,
    checkAndUnlockAchievements,
    getProgress,
    getRarityColor,
    clearNewlyUnlocked: () => setNewlyUnlocked([]),
  };
}
