"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser, Habit } from "@/context/UserContext";
import { COLORS, STARTER_HABITS } from "@/lib/types";

interface Toast {
  message: string;
  type: "success" | "error";
}

export default function AddHabitPage() {
  const { user, habits, createHabit, deleteHabit, habitCategories, loading } =
    useUser();
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitXP, setNewHabitXP] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // -----------------------
  // Add Habit (Optimistic UI)
  // -----------------------
  const addHabit = async () => {
    if (!newHabitName.trim() || newHabitXP <= 0) {
      showToast("Enter valid habit name & XP", "error");
      return;
    }

    try {
      setIsSubmitting(true);

      const color = COLORS[(habits.length || 0) % COLORS.length];

      await createHabit({
        name: newHabitName,
        xpValue: newHabitXP,
        color,
        categoryId: selectedCategory || undefined,
      });

      setNewHabitName("");
      setNewHabitXP(10);
      setSelectedCategory("");

      showToast("Habit added successfully ✓", "success");
    } catch (err) {
      showToast("Failed to add habit", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // -----------------------
  // Delete Habit (Optimistic)
  // -----------------------
  const confirmDeleteHabit = async () => {
    if (!habitToDelete) return;

    try {
      await deleteHabit(habitToDelete.id);
      showToast("Habit deleted", "success");
    } catch {
      showToast("Failed to delete habit", "error");
    } finally {
      setHabitToDelete(null);
    }
  };
  const addStarterHabit = async (starterHabit: typeof STARTER_HABITS[0]) => {
    try {
      setIsSubmitting(true);
      const color = COLORS[(user?.habitsCount || 0) % COLORS.length];

      await createHabit({
        name: starterHabit.name,
        description: starterHabit.description,
        xpValue: starterHabit.xpValue,
        color,
      });

      showToast(`Added ${starterHabit.emoji} ${starterHabit.name}`, "success");
    } catch {
      showToast("Failed to add starter habit", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white py-8 px-4 relative">
      <div className="max-w-3xl mx-auto">

        {/* Toast */}
        {toast && (
          <div
            className={`fixed top-6 right-6 z-[9999]
              px-6 py-3 rounded-lg shadow-2xl text-sm font-semibold
              animate-slide-in
              ${toast.type === "success"
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
              }`}
          >
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="text-2xl mb-4 inline-block hover:text-purple-400 transition-colors"
          >
            ← Back
          </Link>
          <h1 className="text-4xl font-bold mb-2">➕ Add New Habit</h1>
          <p className="text-slate-400">
            Create a new habit and set its XP value
          </p>
        </div>

        {/* Add Habit Form */}
        <div className="bg-slate-700 rounded-lg p-8 mb-8 shadow-lg">
          <div className="space-y-6">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="Habit name"
              className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            />

            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="number"
                value={newHabitXP}
                onChange={(e) =>
                  setNewHabitXP(Math.max(1, parseInt(e.target.value) || 1))
                }
                min="1"
                max="100"
                className="flex-1 px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value="">Select Category</option>
                {habitCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={addHabit}
              disabled={isSubmitting}
              className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 rounded-lg font-semibold transition"
            >
              {isSubmitting ? "Adding..." : "Add Habit"}
            </button>
          </div>
        </div>

        {/* Starter Habits */}
        <div className="bg-slate-700 rounded-lg p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">
            ⭐ Popular Starter Habits
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STARTER_HABITS.map((starter, idx) => (
              <button
                key={idx}
                onClick={() => addStarterHabit(starter)}
                disabled={isSubmitting}
                className="bg-slate-600 hover:bg-slate-500 rounded-lg p-4 text-left transition"
              >
                <h3 className="text-lg font-semibold">
                  <span className="text-2xl mr-2">
                    {starter.emoji}
                  </span>
                  {starter.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {starter.description}
                </p>
                <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold mt-2 inline-block">
                  {starter.xpValue} XP
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Current Habits */}
        <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">
            Your Habits ({habits?.length || 0})
          </h2>

          {habits?.length === 0 ? (
            <p className="text-slate-400">
              No habits yet. Create your first one 🌱
            </p>
          ) : (
            <div className="space-y-3">
              {habits.map((habit: Habit) => (
                <div
                  key={habit.id}
                  className={`${habit.color} bg-opacity-20 border-l-4 ${habit.color} rounded-lg p-4 flex justify-between`}
                >
                  <div>
                    <h3 className="text-lg font-semibold">
                      {habit.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Created:{" "}
                      {new Date(habit.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                      {habit.xpValue} XP
                    </span>

                    <button
                      onClick={() => setHabitToDelete(habit)}
                      className="p-2 hover:bg-red-500 hover:bg-opacity-30 rounded-lg text-red-400 transition"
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
      {habitToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">

          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setHabitToDelete(null)}
          />

          {/* Modal */}
          <div className="relative bg-slate-800 border border-slate-700 rounded-2xl p-8 w-[400px] shadow-2xl animate-fade-in">

            <h3 className="text-xl font-semibold mb-4 text-white">
              Delete Habit?
            </h3>

            <p className="text-slate-400 mb-6">
              Are you sure you want to delete{" "}
              <span className="text-white font-semibold">
                {habitToDelete.name}
              </span>
              ?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setHabitToDelete(null)}
                className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg transition"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteHabit}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}