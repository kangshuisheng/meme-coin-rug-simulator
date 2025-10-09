export interface CoinData {
  id: number;
  symbol: string;
  name: string;
  emoji: string;
  color: string;
  rugChance: number;
}

export interface RugMessage {
  text: string;
  achievement: string;
  type: "rug" | "moon";
}

export const RUG_MESSAGES: RugMessage[] = [
  {
    text: "$HODL 要去月球了... 等等，庄家跑了！🏃‍♂️💨",
    achievement: "韭菜王 👑",
    type: "rug",
  },
  {
    text: "$哈基米 社区很强... 强到把你的钱都拿走了！💸",
    achievement: "社区贡献者 🤝",
    type: "rug",
  },
  {
    text: "恭喜！你成功在最高点接盘！📈➡️📉",
    achievement: "山顶站岗 ⛰️",
    type: "rug",
  },
  {
    text: "开发者说要做事... 做的事就是删除 Telegram！",
    achievement: "信任危机 😭",
    type: "rug",
  },
  {
    text: "DYOR? 你做了，但还是被 rug 了！🔍❌",
    achievement: "研究员 📚",
    type: "rug",
  },
  {
    text: "你一进场，庄家就浇给你了..... 🌱",
    achievement: "浇给 🌱",
    type: "rug",
  },
  {
    text: "流动性已锁定... 锁在庄家钱包里！🔒",
    achievement: "流动性猎人 🎯",
    type: "rug",
  },
  {
    text: "这次不一样... 一样的 rug！",
    achievement: "乐观主义者 🌈",
    type: "rug",
  },
  {
    text: "To the moon! *月球方向错误* 🌙❌",
    achievement: "宇航员 🚀",
    type: "rug",
  },
  {
    text: "钻石手？不，是被套牢了！💎🤲",
    achievement: "钻石手 💎",
    type: "rug",
  },
  {
    text: "$财务自由 让你财务自由... 自由地破产！💸💀",
    achievement: "HODL 大师 🧘",
    type: "rug",
  },
  {
    text: "$格局 打开了... 打开了你的钱包！🧠💰",
    achievement: "格局大师 🎯",
    type: "rug",
  },
  {
    text: "$客服KK 说马上处理... 处理的是你的本金！📞❌",
    achievement: "客服受害者 😭",
    type: "rug",
  },
];

export const MOON_MESSAGES: RugMessage[] = [
  {
    text: "奇迹！你居然没被 rug！🎉",
    achievement: "幸存者 🍀",
    type: "moon",
  },
  {
    text: "恭喜！你是那 20% 的幸运儿！✨",
    achievement: "天选之人 👼",
    type: "moon",
  },
  {
    text: "To the moon! 这次是真的！🚀🌙",
    achievement: "月球居民 🌙",
    type: "moon",
  },
];

export function getRandomRugMessage(): RugMessage {
  const random = Math.random();
  if (random > 0.8) {
    // 20% chance to moon
    return MOON_MESSAGES[Math.floor(Math.random() * MOON_MESSAGES.length)];
  }
  return RUG_MESSAGES[Math.floor(Math.random() * RUG_MESSAGES.length)];
}

export function saveRugToHistory(
  coin: CoinData,
  message: RugMessage,
  priceHistory?: number[]
) {
  if (typeof window === "undefined") return;

  const history = JSON.parse(localStorage.getItem("rugHistory") || "[]");
  history.push({
    coin,
    message,
    priceHistory: priceHistory || [],
    timestamp: Date.now(),
  });
  localStorage.setItem("rugHistory", JSON.stringify(history));

  // Update rug count
  const rugCount = Number.parseInt(localStorage.getItem("rugCount") || "0");
  const newRugCount = rugCount + 1;
  localStorage.setItem("rugCount", newRugCount.toString());
}

export function getRugCount(): number {
  if (typeof window === "undefined") return 0;
  return Number.parseInt(localStorage.getItem("rugCount") || "0");
}

export function getAchievements(): string[] {
  if (typeof window === "undefined") return [];
  const history: { message: RugMessage }[] = JSON.parse(
    localStorage.getItem("rugHistory") || "[]"
  );
  return [...new Set(history.map((h) => h.message.achievement))];
}
