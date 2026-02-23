"use client";

import { useState, useEffect, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Habit, Completion, STARTER_HABITS, COLORS } from "@/lib/types";
import { useUser } from "@/context/UserContext";
import { getLevelFromXP } from "@/lib/getLevelFromXp";

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [totalXP, setTotalXP] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { habits: userHabits, user } = useUser();
  const [levelInfo, setLevelInfo] = useState({ level: 0, currentLevelXP: 0, nextLevelXP: 100, progressPercent: 0 });

  useEffect(() => {
    if (user?.totalXP !== undefined) {
      const newLevelInfo = getLevelFromXP(user.totalXP);
      setLevelInfo(newLevelInfo);
    }
  }, [user?.totalXP]);

  const today = new Date().toISOString().split("T")[0];
  console.log(levelInfo, "level info")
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
        {/* Level Card */}
        <div className="relative overflow-hidden rounded-2xl mb-8 p-6 sm:p-8
  bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600
  shadow-2xl border border-white/10">

          {/* Soft Glow Background */}
          <div className="absolute -top-10 -right-10 w-32 sm:w-40 h-32 sm:h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-32 sm:w-40 h-32 sm:h-40 bg-white/10 rounded-full blur-3xl" />

          <div className="relative z-10">

            {/* Top Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-6">

              {/* Level */}
              <div>
                <p className="text-xs sm:text-sm uppercase tracking-widest text-purple-200 mb-1">
                  Current Level
                </p>
                <p className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                  {levelInfo.level}
                </p>
              </div>

              {/* XP */}
              <div className="sm:text-right">
                <p className="text-xs sm:text-sm uppercase tracking-widest text-purple-200 mb-1">
                  Total XP
                </p>
                <p className="text-2xl sm:text-3xl font-bold">
                  {user?.totalXP ?? 0}
                </p>
              </div>

            </div>

            {/* Progress Bar */}
            <div className="space-y-2">

              <div className="w-full bg-white/20 rounded-full h-3 sm:h-4 overflow-hidden backdrop-blur-sm">
                <div
                  className="h-full rounded-full bg-gradient-to-r 
                     from-yellow-300 via-orange-400 to-pink-400 
                     transition-all duration-700 ease-out"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>

              {/* XP Details */}
              <div className="flex flex-col sm:flex-row sm:justify-between text-[11px] sm:text-xs text-purple-200 font-medium gap-1">
                <span>
                  {levelInfo.currentLevelXP} / {levelInfo.nextLevelXP} XP
                </span>
                <span>
                  {levelInfo.nextLevelXP - levelInfo.currentLevelXP} XP to next level
                </span>
              </div>

            </div>
          </div>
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
          <Link
            href="/goals"
            className="bg-yellow-600 hover:bg-yellow-700 rounded-lg p-6 shadow-lg transition-colors text-center"
          >
            <div className="text-3xl mb-2">🎯</div>
            <h2 className="text-xl font-semibold">Set Goals</h2>
            <p className="text-slate-300 text-sm">Define and track your goals</p>
          </Link>
          <Link
            href="/tasks"
            className="bg-pink-600 hover:bg-pink-700 rounded-lg p-6 shadow-lg transition-colors text-center"
          >
            <div className="text-3xl mb-2">📝</div>
            <h2 className="text-xl font-semibold">Manage Tasks</h2>
            <p className="text-slate-300 text-sm">Organize your daily tasks</p>
          </Link>
        </div>


      </div>
    </div>
  );
}
