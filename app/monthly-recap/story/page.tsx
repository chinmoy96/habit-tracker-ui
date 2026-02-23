"use client";
import React, { useEffect, useRef, useState } from "react";
import * as htmlToImage from "html-to-image";

interface Habit {
  habitName: string;
  dates: Record<string, boolean>;
}

interface MonthlySummaryData {
  month: string;
  totalXp: number;
  strongestCategory: string | null;
  longestStreak: number;
  habitGrid: Habit[];
}

const MonthlyRecapStory: React.FC = () => {
  const [data, setData] = useState<MonthlySummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 400));

      const dummy: MonthlySummaryData = {
        month: "February 2026",
        totalXp: 590,
        strongestCategory: "Relationships",
        longestStreak: 2,
        habitGrid: [
          { habitName: "Morning Run", dates: generateDates([6, 8, 22]) },
          { habitName: "Workout", dates: generateDates([17, 18, 19, 22]) },
          { habitName: "Meditation", dates: generateDates([8, 18, 19, 21, 22]) },
          { habitName: "Reading", dates: generateDates([3, 9, 15, 21]) },
        ],
      };

      setData(dummy);
      setLoading(false);
    };

    fetchData();
  }, []);

  function generateDates(activeDays: number[]) {
    const dates: Record<string, boolean> = {};
    for (let day = 1; day <= 28; day++) {
      const formatted = day.toString().padStart(2, "0");
      const key = `2026-02-${formatted}`;
      dates[key] = activeDays.includes(day);
    }
    return dates;
  }

  const handleExport = async () => {
    if (!cardRef.current) return;
    try {
      setExporting(true);

      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: "#0d0d0f",
      });

      const link = document.createElement("a");
      link.download = "monthly-story-recap.png";
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  if (!data) return null;

  const { month, totalXp, strongestCategory, longestStreak, habitGrid } = data;

  return (
    <div className="min-h-screen flex flex-col items-center bg-black p-10 gap-6">

      {/* Export Button */}
      <button
        onClick={handleExport}
        disabled={exporting}
        className="px-6 py-3 bg-white text-black rounded-full
                   text-sm tracking-widest uppercase
                   hover:opacity-80 transition disabled:opacity-50"
      >
        {exporting ? "Exporting..." : "Export Story"}
      </button>

      {/* Story Card */}
      <div
        ref={cardRef}
        className="w-[1080px] h-[1920px]
                   bg-[#0d0d0f]
                   text-white
                   p-28
                   box-border
                   flex flex-col justify-between"
      >
        {/* Top Section */}
        <div>
          <h1 className="text-[110px] font-serif leading-none tracking-tight mb-16">
            {month}
          </h1>

          <div className="space-y-6 text-3xl text-gray-400">
            <div>Total XP — {totalXp}</div>
            <div>Strongest — {strongestCategory}</div>
            <div>Longest Streak — {longestStreak} days</div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-[1px] bg-[#1a1a1f] my-20" />

        {/* Habit Progress Bars */}
        <div className="space-y-16">
          {habitGrid.map((habit) => {
            const totalDays = Object.keys(habit.dates).length;
            const completed = Object.values(habit.dates).filter(Boolean).length;
            const percent = Math.round((completed / totalDays) * 100);

            return (
              <div key={habit.habitName}>
                <div className="flex justify-between text-2xl mb-4">
                  <span className="text-gray-300">{habit.habitName}</span>
                  <span className="text-gray-500">{percent}%</span>
                </div>

                <div className="w-full h-3 bg-[#1a1a1f] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-lg text-gray-600 tracking-widest uppercase">
          Habit Tracker • Monthly Recap
        </div>
      </div>
    </div>
  );
};

export default MonthlyRecapStory;