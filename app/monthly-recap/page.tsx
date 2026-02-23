"use client";
import React, { useEffect, useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import { useUser } from "@/context/UserContext";

interface Habit {
    habitName: string;
    dates: Record<string, boolean>;
}

interface HabitOption {
    id: string;
    name: string;
}

interface Insights {
    month: string;
    totalDays: number;
    activeDays: number;
    totalCompletions: number;
    consistencyRate: number;
    perfectDays: number;
    weeklyPeak: string | null;
    mostActiveWeekday: string | null;
    monthComparison: {
        xpChangePercent: number;
        completionChange: number;
        consistencyChange: number;
    };
}

const MONTHS = [
    { label: "January", value: 1 },
    { label: "February", value: 2 },
    { label: "March", value: 3 },
    { label: "April", value: 4 },
    { label: "May", value: 5 },
    { label: "June", value: 6 },
    { label: "July", value: 7 },
    { label: "August", value: 8 },
    { label: "September", value: 9 },
    { label: "October", value: 10 },
    { label: "November", value: 11 },
    { label: "December", value: 12 },
];

const MonthlyRecapBrutalistSmart: React.FC = () => {
    const currentYear = new Date().getFullYear();

    const [year, setYear] = useState<number>(currentYear);
    const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
    const [insights, setInsights] = useState<Insights | null>(null);
    const [habitGrid, setHabitGrid] = useState<Habit[]>([]);
    const [selectedHiddenHabits, setSelectedHiddenHabits] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);

    const { getMonthlyInsights, getMonthlySummary, habits: habitOptions } = useUser();
    const cardRef = useRef<HTMLDivElement>(null);


    const toggleHabit = (habitId: string) => {
        setSelectedHiddenHabits((prev) =>
            prev.includes(habitId)
                ? prev.filter((id) => id !== habitId)
                : [...prev, habitId]
        );
    };

    const fetchData = async () => {
        try {
            setLoading(true);

            const [insightsData, summaryData] = await Promise.all([
                getMonthlyInsights(year, month),
                getMonthlySummary(year, month, selectedHiddenHabits),
            ]);

            setInsights(insightsData);
            setHabitGrid(summaryData.habitGrid);
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        if (!cardRef.current) return;
        try {
            setExporting(true);
            const dataUrl = await htmlToImage.toPng(cardRef.current, {
                pixelRatio: 2,
                backgroundColor: "#000000",
            });
            const link = document.createElement("a");
            link.download = "monthly-report.png";
            link.href = dataUrl;
            link.click();
        } finally {
            setExporting(false);
        }
    };

    // -------------------------
    // Selection Screen
    // -------------------------
    if (!insights) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-white">
                <div className="border-4 border-white p-8 space-y-6 font-mono w-[450px]">

                    <h1 className="text-xl uppercase tracking-widest text-center">
                        Generate Monthly Report
                    </h1>

                    <select
                        value={month}
                        onChange={(e) => setMonth(parseInt(e.target.value))}
                        className="bg-black border-2 border-white p-2 w-full text-white"
                    >
                        {MONTHS.map((m) => (
                            <option key={m.value} value={m.value}>
                                {m.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={year}
                        onChange={(e) => setYear(parseInt(e.target.value))}
                        className="bg-black border-2 border-white p-2 w-full text-white"
                    >
                        {Array.from({ length: 6 }).map((_, i) => {
                            const y = currentYear - i;
                            return (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            );
                        })}
                    </select>

                    {/* Habit Checkbox List */}
                    <div className="border-2 border-white p-3 max-h-40 overflow-y-auto">
                        <div className="text-xs uppercase mb-2">
                            Hide Habits (Optional)
                        </div>

                        {habitOptions.map((habit) => (
                            <label
                                key={habit.id}
                                className="flex items-center gap-2 text-xs mb-1 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedHiddenHabits.includes(habit.id)}
                                    onChange={() => toggleHabit(habit.id)}
                                    className="accent-white"
                                />
                                {habit.name}
                            </label>
                        ))}
                    </div>

                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="w-full py-2 border-2 border-white
                       uppercase tracking-widest
                       hover:bg-white hover:text-black transition"
                    >
                        {loading ? "LOADING..." : "GENERATE REPORT"}
                    </button>
                </div>
            </div>
        );
    }

    // -------------------------
    // Report View (unchanged)
    // -------------------------

    const totalDays = insights.totalDays;
    const days = habitGrid.length > 0 ? Object.keys(habitGrid[0].dates) : [];

    const habitNameWidth = 200;
    const horizontalPadding = 128;
    const cardInnerWidth = 1080 - horizontalPadding;
    const availableGridWidth = cardInnerWidth - habitNameWidth;
    const cellSize = Math.floor(availableGridWidth / totalDays);

    return (
    <div className="min-h-screen bg-black flex flex-col items-center p-10 gap-6">

      <button
        onClick={() => {
          setInsights(null);
          setHabitGrid([]);
        }}
        className="px-4 py-2 border border-white text-white text-xs uppercase"
      >
        ← Back
      </button>

      <button
        onClick={handleExport}
        disabled={exporting}
        className="px-6 py-3 border-2 border-white text-white
                   uppercase tracking-widest text-sm
                   hover:bg-white hover:text-black transition"
      >
        {exporting ? "EXPORTING..." : "EXPORT"}
      </button>
            <div
                ref={cardRef}
                className="w-[1080px] h-[1080px]
                   bg-black text-white
                   border-4 border-white
                   p-16
                   box-border
                   flex flex-col justify-between"
            >
                {/* HEADER */}
                <div>
                    <h1 className="text-[60px] font-black uppercase tracking-tight">
                        {insights.month}
                    </h1>

                    <div className="mt-6 grid grid-cols-3 gap-10 font-mono">
                        <div>
                            <div className="text-gray-500 text-sm">ACTIVE DAYS</div>
                            <div className="text-3xl">
                                {insights.activeDays}/{insights.totalDays}
                            </div>
                        </div>

                        <div>
                            <div className="text-gray-500 text-sm">COMPLETIONS</div>
                            <div className="text-3xl">{insights.totalCompletions}</div>
                        </div>

                        <div>
                            <div className="text-gray-500 text-sm">CONSISTENCY</div>
                            <div className="text-3xl">{insights.consistencyRate}%</div>
                        </div>
                    </div>
                </div>

                {/* SECONDARY */}
                <div className="border-t-4 border-white pt-6 font-mono text-sm space-y-2">
                    <div className="flex justify-between">
                        <span>PERFECT DAYS</span>
                        <span>{insights.perfectDays}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>WEEKLY PEAK</span>
                        <span>{insights.weeklyPeak}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>MOST ACTIVE WEEKDAY</span>
                        <span>{insights.mostActiveWeekday}</span>
                    </div>
                </div>

                {/* GRID */}
                <div className="border-t-4 border-white pt-6">
                    <div
                        className="grid text-[10px] font-mono mb-2"
                        style={{
                            gridTemplateColumns: `${habitNameWidth}px repeat(${totalDays}, ${cellSize}px)`,
                        }}
                    >
                        <div />
                        {days.map((date) => (
                            <div key={date} className="text-center">
                                {parseInt(date.split("-")[2])}
                            </div>
                        ))}
                    </div>

                    {habitGrid.map((habit) => (
                        <div
                            key={habit.habitName}
                            className="grid items-center border-t border-white py-2 font-mono text-xs"
                            style={{
                                gridTemplateColumns: `${habitNameWidth}px repeat(${totalDays}, ${cellSize}px)`,
                            }}
                        >
                            <div className="truncate pr-4">
                                {habit.habitName}
                            </div>

                            {Object.entries(habit.dates).map(([date, done]) => (
                                <div
                                    key={date}
                                    style={{
                                        width: cellSize - 4,
                                        height: cellSize - 4,
                                    }}
                                    className={`mx-auto ${done
                                            ? "bg-white"
                                            : "bg-transparent border border-white"
                                        }`}
                                />
                            ))}
                        </div>
                    ))}
                </div>

                <div className="border-t-4 border-white pt-4 text-[10px] font-mono uppercase tracking-widest">
                    SMART MONTHLY PERFORMANCE REPORT
                </div>
            </div>
        </div>
    );
};

export default MonthlyRecapBrutalistSmart;