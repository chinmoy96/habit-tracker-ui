"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Habit, COLORS, STARTER_HABITS } from "@/lib/types";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export default function AddHabitPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitXP, setNewHabitXP] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedHabits = localStorage.getItem("habits");
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("habits", JSON.stringify(habits));
    }
  }, [habits, isLoading]);

  const addHabit = () => {
    if (newHabitName.trim() && newHabitXP > 0) {
      const today = new Date().toISOString().split("T")[0];
      const newHabit: Habit = {
        id: Date.now().toString(),
        name: newHabitName,
        color: COLORS[habits.length % COLORS.length],
        createdAt: today,
        xpValue: newHabitXP,
      };
      setHabits([...habits, newHabit]);
      setNewHabitName("");
      setNewHabitXP(10);
      alert("✓ Habit added successfully!");
    }
  };

  const removeHabit = (id: string) => {
    setHabits(habits.filter((h) => h.id !== id));
  };

  const addStarterHabit = (starterHabit: typeof STARTER_HABITS[0]) => {
    const today = new Date().toISOString().split("T")[0];
    const newHabit: Habit = {
      id: Date.now().toString(),
      name: starterHabit.name,
      color: COLORS[habits.length % COLORS.length],
      createdAt: today,
      xpValue: starterHabit.xpValue,
    };
    setHabits([...habits, newHabit]);
    alert(`✓ Added: ${starterHabit.emoji} ${starterHabit.name}`);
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
        <div className="mb-8">
          <Link href="/" className="text-2xl mb-4 inline-block hover:text-purple-400 transition-colors">
            ← Back
          </Link>
          <h1 className="text-4xl font-bold mb-2">➕ Add New Habit</h1>
          <p className="text-slate-400">Create a new habit and set its XP value</p>
        </div>

        {/* Add Habit Form */}
        <div className="bg-slate-700 rounded-lg p-8 mb-8 shadow-lg">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Habit Name</label>
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addHabit()}
                placeholder="e.g., Drink 8 glasses of water, 30 min workout..."
                className="w-full px-4 py-3 bg-slate-600 text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">XP Points</label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  value={newHabitXP}
                  onChange={(e) => setNewHabitXP(Math.max(1, parseInt(e.target.value) || 1))}
                  onKeyPress={(e) => e.key === "Enter" && addHabit()}
                  min="1"
                  max="100"
                  className="flex-1 px-4 py-3 bg-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <div className="text-right">
                  <p className="text-xs text-slate-400">XP per completion</p>
                  <p className="text-2xl font-bold text-yellow-400">{newHabitXP}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">Higher XP for more challenging activities</p>
            </div>

            <button
              onClick={addHabit}
              className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition-colors text-lg"
            >
              Add Habit
            </button>
          </div>
        </div>

        {/* Starter Habits Templates */}
        <div className="bg-slate-700 rounded-lg p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">⭐ Popular Starter Habits</h2>
          <p className="text-slate-400 mb-4">Click any to quickly add it to your habits</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STARTER_HABITS.map((starter, idx) => (
              <button
                key={idx}
                onClick={() => addStarterHabit(starter)}
                className="bg-slate-600 hover:bg-slate-500 rounded-lg p-4 text-left transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">
                      <span className="text-2xl mr-2">{starter.emoji}</span>
                      {starter.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{starter.description}</p>
                  </div>
                  <span className="bg-purple-700 px-3 py-1 rounded-full whitespace-nowrap ml-2 text-sm font-bold">
                    {starter.xpValue} XP
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Current Habits */}
        <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">Your Habits ({habits.length})</h2>
          {habits.length === 0 ? (
            <p className="text-slate-400">No habits yet. Create your first one above! 🌱</p>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => (
                <div
                  key={habit.id}
                  className={`${habit.color} bg-opacity-20 border-l-4 ${habit.color} rounded-lg p-4 flex items-center justify-between`}
                >
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{habit.name}</h3>
                    <p className="text-xs text-slate-400">Created: {habit.createdAt}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-purple-700 px-3 py-1 rounded-full font-bold text-sm">{habit.xpValue} XP</span>
                    <button
                      onClick={() => removeHabit(habit.id)}
                      className="p-2 hover:bg-red-500 hover:bg-opacity-30 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                      title="Delete habit"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <PWAInstallPrompt />
    </div>
  );
}
