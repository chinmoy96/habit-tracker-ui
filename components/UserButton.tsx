"use client";

import { useState, useRef, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function UserButton() {
    const { data: session, status } = useSession();
    const { user } = useUser();
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    // Close popover when clicking outside
    useEffect(() => {
        function handleClickOutside(event : MouseEvent) {
            // @ts-ignore
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (status === "loading") {
        return (
            <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>
        );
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
        <div className="relative" ref={menuRef}>
            <img
                src={user?.githubImage || session?.user?.image || ""}
                alt={session?.user?.name || "User"}
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 rounded-full cursor-pointer 
                   hover:ring-2 hover:ring-blue-500 
                   transition-all duration-200"
            />

            {isOpen && (
                <div
                    className="absolute right-0 mt-3 w-48 
               bg-slate-800 border border-slate-700 
               rounded-xl shadow-xl 
               py-2 z-50
               origin-top-right
               animate-dropdown"
                >
                    <button
                        onClick={() => {
                            router.push("/profile");
                            setIsOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-200 
                 hover:bg-slate-700 transition-colors"
                    >
                        👤 Profile
                    </button>
                    <button
                        onClick={() => {
                            router.push("/monthly-recap");
                            setIsOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-200 
                 hover:bg-slate-700 transition-colors"
                    >
                        📊 Monthly Recap
                    </button>

                    <button
                        onClick={() => signOut()}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 
                 hover:bg-slate-700 transition-colors"
                    >
                        🚪 Sign Out
                    </button>
                </div>
            )}
        </div>
    );
}