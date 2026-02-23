"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";

interface Toast {
  message: string;
  type: "success" | "error";
}

export default function ManageTasksPage() {
  const {
    tasks,
    createTask,
    deleteTask,
    completeTask,
    getTasksForDate,
    loading,
    user
  } = useUser();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [xpValue, setXpValue] = useState(10);
  const [taskDate, setTaskDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setTitle("");
    setXpValue(10);
  };

  useEffect(() => {
    if (user?.id) {
      getTasksForDate(taskDate);
    }
  }, [taskDate, user]);

  const addTask = async () => {
    if (!title.trim() || xpValue <= 0) {
      showToast("Enter valid task & XP", "error");
      return;
    }

    try {
      setIsSubmitting(true);

      await createTask({
        name:title,
        xpValue,
        taskDate,
      });

      resetForm();
      setShowForm(false);
      showToast("Task created ⚡", "success");
    } catch {
      showToast("Failed to create task", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await completeTask(id);
      showToast("XP earned 🎉", "success");
    } catch {
      showToast("Failed to complete task", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTask(id);
      showToast("Task deleted", "success");
    } catch {
      showToast("Failed to delete task", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const activeTasks = tasks?.filter((t) => !t.is_completed) || [];
  const completedTasks = tasks?.filter((t) => t.is_completed) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white py-8 px-4 relative">
      <div className="max-w-3xl mx-auto">

        {/* Toast */}
        {toast && (
          <div
            className={`fixed top-6 right-6 z-[9999]
            px-6 py-3 rounded-lg shadow-2xl text-sm font-semibold
            transition-all duration-300
            ${toast.type === "success"
                ? "bg-green-600"
                : "bg-red-600"}`}
          >
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <Link
              href="/"
              className="text-2xl mb-4 inline-block hover:text-purple-400 transition-colors"
            >
              ← Back
            </Link>
            <h1 className="text-4xl font-bold">📝 Daily Tasks</h1>
            <p className="text-slate-400">
              Small tasks. Instant XP. No categories.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 hover:bg-purple-700 px-5 py-3 rounded-lg font-semibold transition"
          >
            {showForm ? "Close" : "+ New Task"}
          </button>
        </div>

        {/* Date Filter */}
        <div className="mb-6">
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
            className="px-4 py-2 bg-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>

        {/* Collapsible Form */}
        <div
          className={`transition-all duration-300 overflow-hidden ${
            showForm ? "max-h-[500px] mb-8" : "max-h-0"
          }`}
        >
          {showForm && (
            <div className="bg-slate-700 rounded-lg p-8 shadow-lg space-y-6">

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
                className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />

              <input
                type="number"
                value={xpValue}
                min="1"
                max="200"
                onChange={(e) =>
                  setXpValue(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="w-full px-4 py-3 bg-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                placeholder="XP"
              />

              <button
                onClick={addTask}
                disabled={isSubmitting}
                className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 rounded-lg font-semibold transition-colors text-lg"
              >
                {isSubmitting ? "Creating..." : "Create Task"}
              </button>
            </div>
          )}
        </div>

        {/* Active Tasks */}
        <div className="bg-slate-700 rounded-lg p-6 mb-8 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">
            Active Tasks ({activeTasks.length})
          </h2>

          {activeTasks.length === 0 ? (
            <p className="text-slate-400">No tasks for this day ⚡</p>
          ) : (
            <div className="space-y-3">
              {activeTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-slate-600 rounded-lg p-4 flex items-center justify-between hover:bg-slate-500 transition"
                >
                  <h3 className="text-lg font-semibold">{task.name}</h3>

                  <div className="flex items-center gap-3">
                    <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                      {task.xp_value} XP
                    </span>

                    <button
                      onClick={() => handleComplete(task.id)}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition"
                    >
                      Complete
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-sm transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Tasks */}
        <div className="bg-slate-700 rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4">
            Completed Tasks ({completedTasks.length})
          </h2>

          {completedTasks.length === 0 ? (
            <p className="text-slate-400">Nothing completed yet 🌟</p>
          ) : (
            <div className="space-y-3">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-slate-600 opacity-60 rounded-lg p-4 flex items-center justify-between"
                >
                  <h3 className="text-lg font-semibold line-through">
                    {task.name}
                  </h3>

                  <span className="bg-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                    {task.xp_value} XP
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