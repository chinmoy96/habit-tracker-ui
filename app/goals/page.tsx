"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";

interface Toast {
    message: string;
    type: "success" | "error";
}

export default function AddGoalPage() {
    const {
        goals,
        createGoal,
        deleteGoal,
        completeGoal,
        habitCategories,
        loading,
    } = useUser();

    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [xpValue, setXpValue] = useState(50);
    const [categoryId, setCategoryId] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);

    const showToast = (message: string, type: "success" | "error") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const resetForm = () => {
        setName("");
        setDescription("");
        setXpValue(50);
        setCategoryId("");
        setDueDate("");
    };

    const addGoal = async () => {
        if (!name.trim() || xpValue <= 0) {
            showToast("Enter valid goal name & XP", "error");
            return;
        }

        try {
            setIsSubmitting(true);

            await createGoal({
                name,
                description,
                xpValue,
                categoryId: categoryId || undefined,
                dueDate: dueDate || undefined,
            });

            resetForm();
            setShowForm(false);
            showToast("Goal created 🎯", "success");
        } catch {
            showToast("Failed to create goal", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteGoal(id);
            showToast("Goal deleted", "success");
        } catch {
            showToast("Failed to delete goal", "error");
        }
    };

    const handleComplete = async (id: string) => {
        try {
            await completeGoal(id);
            showToast("XP Awarded 🎉", "success");
        } catch {
            showToast("Failed to complete goal", "error");
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    const activeGoals = goals?.filter((g) => !g.is_completed) || [];
    const completedGoals = goals?.filter((g) => g.is_completed) || [];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white py-6 sm:py-8 px-4 relative">
            <div className="max-w-3xl mx-auto">

                {/* Toast */}
                {toast && (
                    <div
                        className={`
            fixed top-4 left-1/2 -translate-x-1/2 sm:top-6 sm:right-6 sm:left-auto sm:translate-x-0
            z-[9999] px-6 py-3 rounded-xl shadow-2xl text-sm font-semibold
            ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}
          `}
                    >
                        {toast.message}
                    </div>
                )}

                {/* Header */}
                <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Link
                            href="/"
                            className="text-lg sm:text-2xl inline-block hover:text-purple-400 transition-colors"
                        >
                            ← Back
                        </Link>

                        <h1 className="text-3xl sm:text-4xl font-bold mt-2">
                            🎯 One-Time Goals
                        </h1>

                        <p className="text-slate-400 text-sm sm:text-base">
                            Create and complete one-time achievements
                        </p>
                    </div>

                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg font-semibold transition"
                    >
                        {showForm ? "Close" : "+ New Goal"}
                    </button>
                </div>

                {/* Collapsible Form */}
                <div
                    className={`transition-all duration-300 overflow-hidden ${showForm ? "max-h-[800px] mb-8" : "max-h-0"
                        }`}
                >
                    {showForm && (
                        <div className="bg-slate-700 rounded-xl p-5 sm:p-8 shadow-lg space-y-5">

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Goal name"
                                className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            />

                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Description (optional)"
                                className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            />

                            <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                                <input
                                    type="number"
                                    value={xpValue}
                                    min="1"
                                    max="1000"
                                    onChange={(e) =>
                                        setXpValue(Math.max(1, parseInt(e.target.value) || 1))
                                    }
                                    className="px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="XP"
                                />

                                <input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                />
                            </div>

                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                            >
                                <option value="">Select Category</option>
                                {habitCategories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={addGoal}
                                disabled={isSubmitting}
                                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 rounded-lg font-semibold transition-colors text-lg"
                            >
                                {isSubmitting ? "Creating..." : "Create Goal"}
                            </button>
                        </div>
                    )}
                </div>

                {/* Active Goals */}
                <div className="bg-slate-700 rounded-xl p-5 sm:p-6 mb-8 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-semibold mb-4">
                        Active Goals ({activeGoals.length})
                    </h2>

                    {activeGoals.length === 0 ? (
                        <p className="text-slate-400 text-sm">No active goals yet 🚀</p>
                    ) : (
                        <div className="space-y-4">
                            {activeGoals.map((goal) => (
                                <div
                                    key={goal.id}
                                    className="bg-slate-600 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                                >
                                    <div>
                                        <h3 className="text-lg font-semibold">{goal.name}</h3>
                                        {goal.due_date && (
                                            <p className="text-xs text-slate-400">
                                                Due: {new Date(goal.due_date).toLocaleDateString()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2 sm:gap-3">
                                        <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                                            {goal.xp_value} XP
                                        </span>

                                        <button
                                            onClick={() => handleComplete(goal.id)}
                                            className="flex-1 sm:flex-none px-3 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition"
                                        >
                                            Complete
                                        </button>

                                        <button
                                            onClick={() => handleDelete(goal.id)}
                                            className="flex-1 sm:flex-none px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Completed Goals */}
                <div className="bg-slate-700 rounded-xl p-5 sm:p-6 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-semibold mb-4">
                        Completed Goals ({completedGoals.length})
                    </h2>

                    {completedGoals.length === 0 ? (
                        <p className="text-slate-400 text-sm">No completed goals yet 🌟</p>
                    ) : (
                        <div className="space-y-4">
                            {completedGoals.map((goal) => (
                                <div
                                    key={goal.id}
                                    className="bg-slate-600 opacity-60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                                >
                                    <h3 className="text-lg font-semibold line-through">
                                        {goal.name}
                                    </h3>

                                    <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                                        {goal.xp_value} XP
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}