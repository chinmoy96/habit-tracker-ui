"use client";
import { useUser } from "@/context/UserContext";
import React, { use, useEffect, useState } from "react";

type Category = {
  categoryId: string;
  name: string;
  level: number;
  rank: string;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercentage: number;
  completionCount: number;
};

type ProfileData = {
  name: string;
  totalXp: number;
  level: number;
  strongestCategory: string;
  categories: {
    strongestCategory: string;
    categories: Category[];
  }
};

const ProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, getCategoriesStats } = useUser();

  // 🔥 Dummy API Call Placeholder
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);

      // TODO: Replace with real API call
      // const response = await fetch("/api/profile");
      if(user) {
      const data = await getCategoriesStats();
      

    //   const dummyData: ProfileData = {
    //     name: "Ashen One",
    //     totalXp: 780,
    //     level: 6,
    //     strongestCategory: "Health",
    //     categories: [
    //       {
    //         categoryId: "1",
    //         name: "Health",
    //         level: 4,
    //         rank: "Silver",
    //         totalXp: 450,
    //         xpIntoLevel: 90,
    //         xpForNextLevel: 282,
    //         progressPercentage: 31,
    //         completionCount: 12,
    //       },
    //       {
    //         categoryId: "2",
    //         name: "Productivity",
    //         level: 3,
    //         rank: "Bronze",
    //         totalXp: 230,
    //         xpIntoLevel: 50,
    //         xpForNextLevel: 200,
    //         progressPercentage: 25,
    //         completionCount: 8,
    //       },
    //     ],
    //   };
        console.log("Fetched profile data:", data);
        if (typeof data === "object" && data !== null && !Array.isArray(data)) {
          setProfile(data);
        }
        console.log("Profile state updated:", profile);
        setLoading(false);
    };
}

    fetchProfile();
  }, [user?.id]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0f12] text-gray-300">
        <div className="animate-pulse text-lg tracking-wide">
          Loading Profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f12] text-gray-200 p-6">
      <button
        onClick={() => window.history.back()}
        className="mb-6 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
      >
        ← Back to Home
      </button>
      
      {/* HERO SECTION */}
      <div className="bg-gradient-to-br from-[#1c1c24] to-[#141419] 
                      border border-gray-700 rounded-3xl p-8 
                      shadow-2xl mb-8">
        
        <div className="flex items-center justify-between flex-wrap gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-wide">
              {profile?.name}
            </h1>
            <p className="text-gray-400 mt-1">
              Strongest Discipline:{" "}
              <span className="text-purple-400 font-semibold">
                {profile?.categories.strongestCategory}
              </span>
            </p>
          </div>

          <div className="text-right">
            <div className="text-xl font-semibold">
              Level {profile?.level}
            </div>
            <div className="text-gray-400 text-sm">
              Total XP: {profile?.totalXp}
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profile?.categories?.categories.map((cat) => (
          <div
            key={cat.categoryId}
            className="bg-gradient-to-br from-[#1a1a1f] to-[#121218]
                       border border-gray-700 rounded-2xl p-6
                       shadow-lg hover:shadow-2xl
                       transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold tracking-wide">
                {cat.name.toUpperCase()}
              </h2>
              <span className="text-xs px-3 py-1 rounded-full 
                               bg-gradient-to-r from-indigo-500 to-purple-600 
                               text-white font-semibold">
                {cat.rank}
              </span>
            </div>

            <div className="mb-3 text-sm text-gray-400">
              Level {cat.level}
            </div>

            {/* XP BAR */}
            <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
                           transition-all duration-700 ease-out"
                style={{ width: `${cat.progressPercentage}%` }}
              />
            </div>

            <div className="text-xs text-gray-400 mb-4">
              {cat.xpIntoLevel} / {cat.xpForNextLevel} XP
            </div>

            <div className="flex justify-between text-sm border-t border-gray-700 pt-3">
              <span>Total XP: {cat.totalXp}</span>
              <span>Completions: {cat.completionCount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfilePage;