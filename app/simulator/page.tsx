"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  TrendingUp,
  TrendingDown,
  Skull,
  Rocket,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  getRandomRugMessage,
  saveRugToHistory,
  type CoinData,
  type RugMessage,
} from "@/lib/coin-data";
import { useAchievements } from "@/hooks/use-achievements";
import { AchievementToast } from "@/components/achievement-toast";

type SimulationPhase = "loading" | "pumping" | "peak" | "rugging" | "result";

export default function SimulatorPage() {
  const router = useRouter();
  const [coin, setCoin] = useState<CoinData | null>(null);
  const [phase, setPhase] = useState<SimulationPhase>("loading");
  const [price, setPrice] = useState(1.0);
  const [progress, setProgress] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [rugMessage, setRugMessage] = useState<RugMessage | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [priceHistory, setPriceHistory] = useState<number[]>([1.0]);

  const { newlyUnlocked, checkAndUnlockAchievements, clearNewlyUnlocked } =
    useAchievements();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCoin = localStorage.getItem("selectedCoin");
      if (storedCoin) {
        const parsedCoin = JSON.parse(storedCoin);
        setCoin(parsedCoin);
        // 等待 state 更新后再开始模拟
        setTimeout(() => {
          startSimulation(parsedCoin);
        }, 0);
      } else {
        router.push("/");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playSound = (type: "pump" | "rug" | "moon") => {
    if (!soundEnabled || typeof window === "undefined") return;

    const audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === "pump") {
      oscillator.frequency.value = 440;
      oscillator.type = "square";
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.1
      );
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === "rug") {
      oscillator.frequency.value = 880;
      oscillator.type = "sawtooth";
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.5
      );
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === "moon") {
      oscillator.frequency.value = 660;
      oscillator.type = "sine";
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.3
      );
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    }
  };

  const startSimulation = (simulationCoin: CoinData) => {
    setPhase("pumping");
    setProgress(0);

    const pumpInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 60) {
          clearInterval(pumpInterval);
          setPhase("peak");
          setTimeout(() => startRugging(simulationCoin), 1500);
          return 60;
        }
        const newProgress = prev + 2;
        const newPrice = 1.0 + (newProgress / 60) * 9;
        setPrice(newPrice);
        setPriceHistory((prev) => [...prev, newPrice]);
        if (newProgress % 10 === 0) playSound("pump");
        return newProgress;
      });
    }, 100);
  };

  const startRugging = (simulationCoin: CoinData) => {
    const message = getRandomRugMessage();
    setRugMessage(message);

    if (message.type === "rug") {
      setPhase("rugging");
      playSound("rug");

      const rugInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(rugInterval);
            setPhase("result");
            setTimeout(() => {
              if (simulationCoin) {
                // 使用 setPriceHistory 的回调来获取最新值
                setPriceHistory((latestPriceHistory) => {
                  saveRugToHistory(simulationCoin, message, latestPriceHistory);
                  // 短暂延迟确保localStorage更新完成
                  setTimeout(() => {
                    setShowModal(true);
                  }, 100);
                  return latestPriceHistory;
                });
              } else {
                setShowModal(true);
              }
            }, 500);
            return 100;
          }
          const newProgress = prev + 3;
          const rugProgress = (newProgress - 60) / 40;
          const newPrice = price * (1 - rugProgress * 0.95);
          setPrice(Math.max(newPrice, 0.05));
          setPriceHistory((prev) => [...prev, Math.max(newPrice, 0.05)]);
          return newProgress;
        });
      }, 80);
    } else {
      setPhase("result");
      playSound("moon");
      setProgress(100);
      const moonPrice = price * 1.5;
      setPrice(moonPrice);
      setPriceHistory((prev) => [...prev, moonPrice]);
      setTimeout(() => {
        if (simulationCoin) {
          // 使用 setPriceHistory 的回调来获取最新值
          setPriceHistory((latestPriceHistory) => {
            saveRugToHistory(simulationCoin, message, latestPriceHistory);
            // 短暂延迟确保localStorage更新完成
            setTimeout(() => {
              setShowModal(true);
            }, 100);
            return latestPriceHistory;
          });
        } else {
          setShowModal(true);
        }
      }, 500);
    }
  };

  const handleContinue = () => {
    if (rugMessage && coin) {
      localStorage.setItem(
        "lastResult",
        JSON.stringify({ coin, message: rugMessage, priceHistory })
      );
      router.push("/result");
    }
  };

  const handleBackHome = () => {
    router.push("/");
  };

  if (!coin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 pixel-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
      <AchievementToast
        achievements={newlyUnlocked}
        onClose={clearNewlyUnlocked}
      />

      <div className="w-full max-w-4xl">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-5xl font-bold text-primary mb-2">
            {coin.emoji} {coin.symbol}
          </h1>
          <p className="text-lg text-muted-foreground">{coin.name}</p>
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-8"
        >
          <Card className="bg-card border-2 border-border p-8 pixel-border">
            <div className="text-6xl md:text-8xl font-bold mb-4">
              <motion.span
                key={price}
                initial={{
                  scale: 1.2,
                  color: phase === "rugging" ? "#ef4444" : "#22c55e",
                }}
                animate={{
                  scale: 1,
                  color: phase === "rugging" ? "#ef4444" : "#22c55e",
                }}
                className={
                  phase === "rugging" ? "text-destructive" : "text-primary"
                }
              >
                {price.toFixed(2)}x
              </motion.span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xl">
              {phase === "pumping" && (
                <>
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <span className="text-primary font-bold">PUMPING!</span>
                </>
              )}
              {phase === "peak" && (
                <>
                  <Rocket className="w-6 h-6 text-accent" />
                  <span className="font-bold">PEAK!</span>
                </>
              )}
              {phase === "rugging" && (
                <>
                  <TrendingDown className="w-6 h-6 text-destructive" />
                  <span className="text-destructive font-bold pixel-shake">
                    RUGGING!
                  </span>
                </>
              )}
              {phase === "result" && rugMessage?.type === "moon" && (
                <>
                  <Rocket className="w-6 h-6 text-primary" />
                  <span className="text-primary font-bold">TO THE MOON!</span>
                </>
              )}
            </div>
          </Card>
        </motion.div>

        <div className="mb-8">
          <Progress value={progress} className="h-4 pixel-border" />
          <div className="flex justify-between mt-2 text-sm text-muted-foreground">
            <span>Start</span>
            <span>{progress.toFixed(0)}%</span>
            <span>End</span>
          </div>
        </div>

        <div className="relative h-64 mb-8">
          <AnimatePresence>
            {phase === "pumping" && (
              <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  animate={{ y: [0, -20, 0] }}
                  transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1 }}
                  className="text-9xl"
                >
                  {coin.emoji}
                </motion.div>
              </motion.div>
            )}
            {phase === "peak" && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: 3, duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="text-9xl">{coin.emoji}</div>
              </motion.div>
            )}
            {phase === "rugging" && (
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: 200, rotate: 360 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="text-9xl">{coin.emoji}</div>
              </motion.div>
            )}
            {phase === "result" && rugMessage?.type === "moon" && (
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: -200, scale: 2 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="text-9xl">{coin.emoji}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </Button>
        </div>

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="bg-card border-2 border-primary pixel-border-glow max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl text-center">
                {rugMessage?.type === "rug" ? (
                  <span className="text-destructive flex items-center justify-center gap-2">
                    <Skull className="w-8 h-8" />
                    RUG PULL!
                  </span>
                ) : (
                  <span className="text-primary flex items-center justify-center gap-2">
                    <Rocket className="w-8 h-8" />
                    TO THE MOON!
                  </span>
                )}
              </DialogTitle>
              <DialogDescription className="text-center text-lg pt-4">
                <span className="text-foreground block mb-4">
                  {rugMessage?.text}
                </span>
                {newlyUnlocked.length > 0 && (
                  <span className="font-bold text-xl block">
                    🎉 真正的成就解锁:{" "}
                    {newlyUnlocked.map((a) => a.name).join(", ")}
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col gap-2 sm:flex-col">
              <Button
                onClick={handleContinue}
                className="w-full bg-primary text-primary-foreground pixel-pulse"
              >
                查看结果 & 分享
              </Button>
              <Button
                onClick={handleBackHome}
                variant="outline"
                className="w-full bg-transparent"
              >
                返回首页
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
