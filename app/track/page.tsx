"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Habit, Completion, XP_FOR_LEVEL } from "@/lib/types";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export default function TrackPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [totalXP, setTotalXP] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from localStorage
  useEffect(() => {
    const savedHabits = localStorage.getItem("habits");
    const savedCompletions = localStorage.getItem("completions");
    const savedXP = localStorage.getItem("totalXP");

    if (savedHabits) setHabits(JSON.parse(savedHabits));
    if (savedCompletions) setCompletions(JSON.parse(savedCompletions));
    if (savedXP) setTotalXP(parseInt(savedXP));
    setIsLoading(false);
  }, []);

  // Save data to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("completions", JSON.stringify(completions));
      localStorage.setItem("totalXP", totalXP.toString());
    }
  }, [completions, totalXP, isLoading]);

  const toggleHabitCompletion = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const existing = completions.find(
      (c) => c.habitId === habitId && c.date === selectedDate
    );

    if (existing) {
      setCompletions(completions.filter((c) => c !== existing));
      setTotalXP(Math.max(0, totalXP - habit.xpValue));
    } else {
      setCompletions([...completions, { habitId, date: selectedDate }]);
      setTotalXP(totalXP + habit.xpValue);
    }
  };

  const isHabitCompleted = (habitId: string) => {
    return completions.some((c) => c.habitId === habitId && c.date === selectedDate);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const selectedDateObj = new Date(selectedDate);
  const currentMonth = new Date();
  const daysInMonth = getDaysInMonth(selectedDateObj);
  const firstDay = getFirstDayOfMonth(selectedDateObj);

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${selectedDateObj.getFullYear()}-${String(selectedDateObj.getMonth() + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
    calendarDays.push(dateStr);
  }

  const completedCountForDate = (dateStr: string) => {
    return completions.filter((c) => c.date === dateStr).length;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-2xl mb-4 inline-block hover:text-purple-400 transition-colors">
            ← Back
          </Link>
          <h1 className="text-4xl font-bold mb-2">📅 Track Habits</h1>
          <p className="text-slate-400">Mark completions and backtrack to past dates</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-700 rounded-lg p-6 shadow-lg sticky top-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                  {selectedDateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </h2>
              </div>

              {/* Day Labels */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center text-xs font-bold text-slate-400">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((dateStr, idx) => {
                  if (dateStr === null) {
                    return <div key={`empty-${idx}`} className="aspect-square"></div>;
                  }

                  const isSelected = dateStr === selectedDate;
                  const completedCount = completedCountForDate(dateStr);
                  const isToday = dateStr === new Date().toISOString().split("T")[0];
                  const isFuture = new Date(dateStr) > new Date();

                  return (
                    <button
                      key={dateStr}
                      onClick={() => !isFuture && setSelectedDate(dateStr)}
                      className={`
                        aspect-square rounded-lg text-xs font-bold transition-all
                        ${isSelected ? "bg-purple-600 ring-2 ring-purple-400" : "bg-slate-600"}
                        ${isToday ? "ring-2 ring-yellow-400" : ""}
                        ${isFuture ? "opacity-50 cursor-not-allowed" : "hover:bg-slate-500 cursor-pointer"}
                        ${completedCount > 0 ? "bg-opacity-80" : ""}
                      `}
                      disabled={isFuture}
                    >
                      <div>{dateStr.split("-")[2]}</div>
                      {completedCount > 0 && <div className="text-xs">✓{completedCount}</div>}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-600">
                <p className="text-sm text-slate-400">
                  Selected: <span className="font-bold">{selectedDate}</span>
                </p>
                <p className="text-xs text-slate-500 mt-1">Click a date to mark habits</p>
              </div>
            </div>
          </div>

          {/* Habits for Selected Date */}
          <div className="lg:col-span-2">
            <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-1">{selectedDate}</h2>
                <p className="text-slate-400">
                  {new Date(selectedDate).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>

              {habits.length === 0 ? (
                <p className="text-slate-400 text-center py-12">
                  No habits yet.{" "}
                  <Link href="/add-habit" className="text-purple-400 hover:text-purple-300">
                    Create one to get started
                  </Link>
                </p>
              ) : (
                <div className="space-y-3">
                  {habits.map((habit) => {
                    const completed = isHabitCompleted(habit.id);
                    const completionCount = completions.filter((c) => c.habitId === habit.id).length;

                    return (
                      <button
                        key={habit.id}
                        onClick={() => toggleHabitCompletion(habit.id)}
                        className={`
                          w-full p-4 rounded-lg transition-all text-left
                          ${habit.color} bg-opacity-20 border-l-4 ${habit.color}
                          ${completed ? "ring-2 ring-offset-2 ring-offset-slate-700 ring-green-400" : ""}
                          hover:bg-opacity-30 active:scale-95
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold">{habit.name}</h3>
                              <span className="text-xs bg-slate-600 px-2 py-1 rounded">
                                {habit.xpValue} XP
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">
                              Total completions: {completionCount} days
                            </p>
                          </div>
                          <div className="text-4xl ml-4">
                            {completed ? "✅" : "⭕"}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Stats for Selected Date */}
              {habits.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-600">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-600 rounded-lg p-4 text-center">
                      <p className="text-sm text-slate-400 mb-1">Completed Today</p>
                      <p className="text-3xl font-bold">
                        {completions.filter((c) => c.date === selectedDate).length} / {habits.length}
                      </p>
                    </div>
                    <div className="bg-slate-600 rounded-lg p-4 text-center">
                      <p className="text-sm text-slate-400 mb-1">XP for This Date</p>
                      <p className="text-3xl font-bold text-yellow-400">
                        +
                        {completions
                          .filter((c) => c.date === selectedDate)
                          .reduce((sum, c) => {
                            const habit = habits.find((h) => h.id === c.habitId);
                            return sum + (habit?.xpValue || 0);
                          }, 0)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <PWAInstallPrompt />
    </div>
  );
}
