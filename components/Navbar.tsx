"use client";

import { useState } from "react";
import Link from "next/link";
import UserButton from "./UserButton";
import { useSession } from "next-auth/react";
import { useUser } from "@/context/UserContext";

export default function Navbar() {
  const { data: session } = useSession();
  const { user, loading, updateUserName, habits } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/20 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3">

        {/* Top Bar */}
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link
            href="/"
            className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            🎮 XP Tracker
          </Link>

          {/* Desktop Right */}
          <div className="hidden sm:flex items-center gap-6">
            <UserButton />
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="sm:hidden text-gray-700 text-2xl"
          >
            {isOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Collapsible Section (Mobile + User Info) */}
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isOpen ? "max-h-[400px] mt-4" : "max-h-0"
          }`}
        >
          {/* Mobile UserButton */}
          <div className="sm:hidden mb-4">
            <UserButton />
          </div>

          {/* User Info */}
          {user && !loading && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {/* Name Card */}
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Name
                </p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold truncate">{user.name}</p>
                  <button
                    onClick={() => {
                      const newName = prompt("Enter new name:", user.name);
                      if (newName && newName.trim()) {
                        updateUserName(newName.trim());
                      }
                    }}
                    className="text-indigo-600 hover:text-indigo-800 text-sm"
                  >
                    ✏️
                  </button>
                </div>
              </div>

              {/* XP Card */}
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Total XP
                </p>
                <p className="text-lg font-bold text-indigo-600">
                  {user.totalXP}
                </p>
              </div>

              {/* Today Completions */}
              <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Today
                </p>
                <p className="text-lg font-bold text-green-600">
                  {habits.filter((h) => h.isCompleted).length}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Desktop User Info (Always Visible) */}
        {user && !loading && (
          <div className="hidden sm:grid grid-cols-3 gap-3 mt-4">

            <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Name
              </p>
              <div className="flex items-center justify-between">
                <p className="font-semibold truncate">{user.name}</p>
                <button
                  onClick={() => {
                    const newName = prompt("Enter new name:", user.name);
                    if (newName && newName.trim()) {
                      updateUserName(newName.trim());
                    }
                  }}
                  className="text-indigo-600 hover:text-indigo-800 text-sm"
                >
                  ✏️
                </button>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Total XP
              </p>
              <p className="text-lg font-bold text-indigo-600">
                {user.totalXP}
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow">
              <p className="text-xs uppercase tracking-wide text-gray-500">
                Today
              </p>
              <p className="text-lg font-bold text-green-600">
                {habits.filter((h) => h.isCompleted).length}
              </p>
            </div>
          </div>
        )}

        {loading && (
          <div className="mt-4 h-12 bg-gray-200 rounded-lg animate-pulse" />
        )}
      </div>
    </nav>
  );
}