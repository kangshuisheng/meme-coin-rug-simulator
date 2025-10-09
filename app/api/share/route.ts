import { NextResponse } from "next/server"

interface ShareRequest {
  coinSymbol: string
  lossPercentage: number
  achievement: string
  templateType?: "self-deprecating" | "motivational" | "humorous" | "dramatic"
}

const TEMPLATES = {
  "self-deprecating": [
    "我在 {coin} 上被 rug 了 {loss}%！我是专业韭菜 {achievement} 🎮💸",
    "{coin} 让我体验了什么叫'财富自由'... 自由到钱包空了！{achievement} 😭",
    "又一次完美的高位接盘！{coin} {loss}% 损失！{achievement} 🤡",
  ],
  motivational: [
    "又一次 rug pull 经历！{coin} 让我学到：永远 DYOR！{achievement} 💪",
    "{coin} 教会我：失败是成功之母！已经失败 {loss}% 了！{achievement} 🚀",
    "每一次 rug 都是成长！{coin} -{loss}% 但我还在！{achievement} 💎",
  ],
  humorous: [
    "{coin} 教会我什么叫'买在山顶'！{achievement} 😂 你能活更久吗？",
    "我的投资策略：买入 {coin}，等待 rug，损失 {loss}%！{achievement} 🎪",
    "{coin} 庄家：谢谢你的捐赠！我：{achievement} 🎁",
  ],
  dramatic: [
    "💀 {coin} RUG PULL 惨案！损失 {loss}%！{achievement} 这就是 meme 币的真相...",
    "⚠️ 警告：{coin} 已 rug！{loss}% 蒸发！{achievement} 血的教训！",
    "🚨 {coin} 崩盘实录！-{loss}%！{achievement} 见证历史！",
  ],
}

export async function POST(request: Request) {
  try {
    const body: ShareRequest = await request.json()
    const { coinSymbol, lossPercentage, achievement, templateType = "self-deprecating" } = body

    // Get random template from selected type
    const templates = TEMPLATES[templateType]
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)]

    // Generate share text
    const shareText = randomTemplate
      .replace("{coin}", coinSymbol)
      .replace("{loss}", lossPercentage.toFixed(0))
      .replace("{achievement}", achievement)

    // Add hashtags
    const fullShareText = `${shareText} #MemeRugSim #CryptoTherapy`

    return NextResponse.json({
      success: true,
      shareText: fullShareText,
      twitterUrl: `https://x.com/intent/tweet?text=${encodeURIComponent(fullShareText)}`,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to generate share text" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Share API - Use POST to generate share text",
    templates: Object.keys(TEMPLATES),
  })
}
