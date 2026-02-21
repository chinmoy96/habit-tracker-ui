"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function UserButton() {
  const { data: session, status } = useSession();
  const router = useRouter();
  console.log("Session status:", status);

  if (status === "loading") {
    return <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>;
  }

  if (status === "unauthenticated") {
    return (
      <button
        onClick={() => signIn("github")}
        className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
      >
        Sign in with GitHub
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="text-right">
        <p className="text-sm font-medium">{session?.user?.name}</p>
        <p className="text-xs text-gray-500">{session?.user?.email}</p>
      </div>
      <div className="relative group">
        <img
          src={session?.user?.image || ""}
          alt={session?.user?.name || "User"}
          className="w-10 h-10 rounded-full cursor-pointer hover:ring-2 hover:ring-blue-500"
        />
        <button
          onClick={() => signOut()}
          className="absolute right-0 mt-2 px-3 py-2 bg-red-500 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
