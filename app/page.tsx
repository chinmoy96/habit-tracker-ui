"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Habit, Completion, XP_FOR_LEVEL, STARTER_HABITS, COLORS } from "@/lib/types";

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [totalXP, setTotalXP] = useState(0);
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
      localStorage.setItem("habits", JSON.stringify(habits));
    }
  }, [habits, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("completions", JSON.stringify(completions));
    }
  }, [completions, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("totalXP", totalXP.toString());
    }
  }, [totalXP, isLoading]);

  const level = Math.floor(totalXP / XP_FOR_LEVEL) + 1;
  const currentLevelXP = (level - 1) * XP_FOR_LEVEL;
  const nextLevelXP = level * XP_FOR_LEVEL;
  const xpProgress = ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;

  const today = new Date().toISOString().split("T")[0];

  const addHabit = (name: string, xpValue: number) => {
    if (name.trim() && xpValue > 0) {
      const newHabit: Habit = {
        id: Date.now().toString(),
        name: name,
        color: ["bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500", "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-cyan-500"][habits.length % 8],
        createdAt: today,
        xpValue: xpValue,
      };
      setHabits([...habits, newHabit]);
    }
  };

  const addStarterHabit = (starter: typeof STARTER_HABITS[0]) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      name: starter.name,
      color: COLORS[habits.length % COLORS.length],
      createdAt: today,
      xpValue: starter.xpValue,
    };
    setHabits([...habits, newHabit]);
  };

  const removeHabit = (id: string) => {
    setHabits(habits.filter((h) => h.id !== id));
    setCompletions(completions.filter((c) => c.habitId !== id));
  };

  const getCompletionStreak = (habitId: string) => {
    let streak = 0;
    const sorted = [...completions]
      .filter((c) => c.habitId === habitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sorted.length === 0) return 0;

    let currentDate = new Date();
    for (const completion of sorted) {
      const completionDate = new Date(completion.date);
      const diffTime = currentDate.getTime() - completionDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === streak) {
        streak++;
        currentDate = completionDate;
      } else {
        break;
      }
    }
    return streak;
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
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">🎮 XP Tracker</h1>
            <p className="text-slate-400">Build habits and level up!</p>
          </div>
        </div>

        {/* Level Card */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-6 mb-8 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-purple-100 mb-1">Current Level</p>
              <p className="text-5xl font-bold">{level}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-purple-100 mb-1">Total XP</p>
              <p className="text-3xl font-bold">{totalXP}</p>
            </div>
          </div>
          <div className="w-full bg-purple-900 rounded-full h-4">
            <div
              className="bg-yellow-400 h-4 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(xpProgress, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-purple-100 mt-2 text-right">
            {totalXP - currentLevelXP} / {XP_FOR_LEVEL} XP to next level
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link
            href="/add-habit"
            className="bg-blue-600 hover:bg-blue-700 rounded-lg p-6 shadow-lg transition-colors text-center"
          >
            <div className="text-3xl mb-2">➕</div>
            <h2 className="text-xl font-semibold">Add New Habit</h2>
            <p className="text-slate-300 text-sm">Create a new habit</p>
          </Link>
          <Link
            href="/track"
            className="bg-green-600 hover:bg-green-700 rounded-lg p-6 shadow-lg transition-colors text-center"
          >
            <div className="text-3xl mb-2">📅</div>
            <h2 className="text-xl font-semibold">Track Habits</h2>
            <p className="text-slate-300 text-sm">Mark completions with calendar</p>
          </Link>
        </div>

        {/* Habits Summary */}
        {habits.length > 0 && (
          <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Your Habits ({habits.length})</h2>
            <div className="space-y-2">
              {habits.map((habit) => {
                const completedDays = completions.filter((c) => c.habitId === habit.id).length;
                return (
                  <div key={habit.id} className="flex items-center justify-between bg-slate-600 p-3 rounded-lg">
                    <div>
                      <p className="font-semibold">{habit.name}</p>
                      <p className="text-xs text-slate-300">{completedDays} days completed</p>
                    </div>
                    <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">{habit.xpValue} XP</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {habits.length === 0 && (
          <div className="bg-slate-700 rounded-lg p-8 shadow-lg">
            <h2 className="text-2xl font-semibold mb-2 text-center">⭐ Get Started with Popular Habits</h2>
            <p className="text-slate-400 text-center mb-6">Click any to quickly add it - or create your own on the Add Habit page</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STARTER_HABITS.map((starter, idx) => (
                <button
                  key={idx}
                  onClick={() => addStarterHabit(starter)}
                  className="bg-slate-600 hover:bg-slate-500 rounded-lg p-3 text-left transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold">
                        <span className="text-xl mr-2">{starter.emoji}</span>
                        {starter.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">{starter.description}</p>
                    </div>
                    <span className="bg-purple-700 px-2 py-1 rounded text-xs font-bold whitespace-nowrap ml-2">
                      {starter.xpValue} XP
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link
                href="/add-habit"
                className="text-purple-400 hover:text-purple-300 text-sm"
              >
                Or create a custom habit →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
