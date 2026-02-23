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

const MonthlyRecapBrutalist: React.FC = () => {
  const [data, setData] = useState<MonthlySummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 300));

      const dummy: MonthlySummaryData = {
        month: "FEBRUARY 2026",
        totalXp: 590,
        strongestCategory: "RELATIONSHIPS",
        longestStreak: 2,
        habitGrid: [
          { habitName: "MORNING RUN", dates: generateDates([6, 8, 22]) },
          { habitName: "WORKOUT", dates: generateDates([17, 18, 19, 22]) },
          { habitName: "MEDITATION", dates: generateDates([8, 18, 19, 21, 22]) },
          { habitName: "READING", dates: generateDates([3, 9, 15, 21]) },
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
        backgroundColor: "#000000",
      });

      const link = document.createElement("a");
      link.download = "brutalist-monthly.png";
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        LOADING...
      </div>
    );
  }

  if (!data) return null;

  const { month, totalXp, strongestCategory, longestStreak, habitGrid } = data;
  const days = Object.keys(habitGrid[0].dates);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center p-10 gap-6">

      <button
        onClick={handleExport}
        disabled={exporting}
        className="px-6 py-3 border-2 border-white text-white
                   uppercase tracking-widest text-sm
                   hover:bg-white hover:text-black transition"
      >
        {exporting ? "EXPORTING..." : "EXPORT"}
      </button>

      {/* Brutalist Card */}
      <div
        ref={cardRef}
        className="w-[1080px] h-[1080px]
                   bg-black text-white
                   border-4 border-white
                   p-16
                   box-border
                   flex flex-col justify-between"
      >
        {/* Header */}
        <div>
          <h1 className="text-[90px] font-black tracking-tight leading-none">
            {month}
          </h1>

          <div className="mt-10 grid grid-cols-3 gap-10 text-lg font-mono">
            <div>
              <div className="text-gray-500">TOTAL XP</div>
              <div className="text-3xl">{totalXp}</div>
            </div>

            <div>
              <div className="text-gray-500">STRONGEST</div>
              <div className="text-2xl">{strongestCategory}</div>
            </div>

            <div>
              <div className="text-gray-500">STREAK</div>
              <div className="text-3xl">{longestStreak} DAYS</div>
            </div>
          </div>
        </div>

        {/* Grid Section */}
        <div className="mt-12 border-t-4 border-white pt-8">

          {/* Day Header */}
          <div
            className="grid text-xs font-mono mb-6"
            style={{
              gridTemplateColumns: `220px repeat(${days.length}, 18px) 60px`,
            }}
          >
            <div />
            {days.map((date) => (
              <div key={date} className="text-center">
                {parseInt(date.split("-")[2])}
              </div>
            ))}
            <div className="text-right">%</div>
          </div>

          {/* Habit Rows */}
          {habitGrid.map((habit) => {
            const totalDays = Object.keys(habit.dates).length;
            const completed = Object.values(habit.dates).filter(Boolean).length;
            const percent = Math.round((completed / totalDays) * 100);

            return (
              <div
                key={habit.habitName}
                className="grid items-center border-t border-white py-4 font-mono"
                style={{
                  gridTemplateColumns: `220px repeat(${days.length}, 18px) 60px`,
                }}
              >
                <div className="truncate pr-4 text-sm">
                  {habit.habitName}
                </div>

                {Object.entries(habit.dates).map(([date, done]) => (
                  <div
                    key={date}
                    className={`w-3 h-3 mx-auto ${
                      done ? "bg-white" : "bg-transparent border border-white"
                    }`}
                  />
                ))}

                <div className="text-right text-sm">
                  {percent}%
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t-4 border-white pt-6 text-xs font-mono uppercase tracking-widest">
          HABIT TRACKER SYSTEM — MONTHLY DATA REPORT
        </div>
      </div>
    </div>
  );
};

export default MonthlyRecapBrutalist;