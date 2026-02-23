"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useUser, Habit, Completion } from "@/context/UserContext";
import { XP_FOR_LEVEL } from "@/lib/types";

export default function TrackPage() {
  const { user, habits, completions, completeHabit, removeCompletionByHabitAndDate, loading, gethabitsByDate } = useUser();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const toggleHabitCompletion = async (habitId: string) => {
    try {
      if (habits.find(h => h.id === habitId)?.isCompleted) {
        await removeCompletionByHabitAndDate(habitId, selectedDate);
      } else {
        await completeHabit(habitId, selectedDate);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to update completion";
      setError(errorMsg);
      console.error("Error updating completion:", err);
    } finally {
      gethabitsByDate(selectedDate);
      setIsSubmitting(false);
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
    return completions.filter((c) => c.date === dateStr).length || 0;
  };

  if (loading) {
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
                      onClick={() => {
                        if (!isFuture) setSelectedDate(dateStr);
                        console.log("Selected date:", dateStr);
                        gethabitsByDate(dateStr);
                      }}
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

              {error && (
                <div className="mb-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-red-200 text-sm">
                  {error}
                </div>
              )}

              {!user || habits.length === 0 ? (
                <p className="text-slate-400 text-center py-12">
                  No habits yet.{" "}
                  <Link href="/add-habit" className="text-purple-400 hover:text-purple-300">
                    Create one to get started
                  </Link>
                </p>
              ) : (
                <div className="space-y-4">
                  {habits.map((habit: Habit) => {
                    const completed = habit.isCompleted;

                    return (
                      <button
                        key={habit.id}
                        onClick={() => toggleHabitCompletion(habit.id)}
                        disabled={isSubmitting}
                        className={`
          group relative w-full rounded-2xl p-5 text-left
          transition-all duration-300 ease-out
          backdrop-blur-md
          bg-slate-800/60
          border border-slate-600/40
          hover:border-purple-500/50
          hover:shadow-xl hover:shadow-purple-500/10
          active:scale-[0.97]
          ${completed ? "ring-2 ring-green-400 shadow-lg shadow-green-400/20" : ""}
        `}
                      >
                        {/* Glow background */}
                        <div
                          className={`
            absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300
            ${completed ? "bg-gradient-to-r from-green-500/10 to-emerald-500/10 opacity-100" : ""}
          `}
                        />

                        <div className="relative flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold tracking-wide">
                                {habit.name}
                              </h3>

                              <span className="text-xs bg-purple-600/20 text-purple-300 px-3 py-1 rounded-full font-medium">
                                {habit.xpValue} XP
                              </span>
                            </div>

                            <div className="text-xs text-slate-400">
                              Tap to {completed ? "undo completion" : "complete"}
                            </div>
                          </div>

                          {/* Animated Status Icon */}
                          <div className="text-3xl ml-4 transition-all duration-300">
                            {completed ? (
                              <div className="animate-bounce text-green-400">✓</div>
                            ) : (
                              <div className="text-slate-500 group-hover:text-purple-400 transition-colors">
                                ○
                              </div>
                            )}
                          </div>
                        </div>

                        {/* XP Pop Animation */}
                        {completed && (
                          <div className="absolute -top-2 right-6 text-yellow-400 text-sm font-bold animate-ping opacity-75">
                            +{habit.xpValue}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
