"use client";

import Link from "next/link";
import UserButton from "./UserButton";
import { useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-blue-600">XP Tracker</span>
        </Link>

        <div className="flex items-center gap-8">
          {session && (
            <>
              <Link href="/track" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                Track Habits
              </Link>
              <Link href="/add-habit" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                Add Habit
              </Link>
            </>
          )}
          <UserButton />
        </div>
      </div>
    </nav>
  );
}
