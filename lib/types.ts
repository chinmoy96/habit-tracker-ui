export interface Habit {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  xpValue: number;
}

export interface Completion {
  habitId: string;
  date: string; // YYYY-MM-DD
}

export interface StarterHabit {
  name: string;
  xpValue: number;
  emoji: string;
  description: string;
}

export const STARTER_HABITS: StarterHabit[] = [
  {
    name: "Drink 8 glasses of water",
    xpValue: 10,
    emoji: "💧",
    description: "Stay hydrated throughout the day",
  },
  {
    name: "Exercise for 30 minutes",
    xpValue: 20,
    emoji: "💪",
    description: "Physical activity to stay fit",
  },
  {
    name: "Read for 30 minutes",
    xpValue: 15,
    emoji: "📚",
    description: "Expand your knowledge and imagination",
  },
  {
    name: "Meditate for 10 minutes",
    xpValue: 15,
    emoji: "🧘",
    description: "Calm your mind and reduce stress",
  },
  {
    name: "Sleep 8 hours",
    xpValue: 20,
    emoji: "😴",
    description: "Get proper rest for your health",
  },
  {
    name: "No social media",
    xpValue: 15,
    emoji: "📵",
    description: "Digital detox for better focus",
  },
  {
    name: "Journal",
    xpValue: 10,
    emoji: "📔",
    description: "Reflect on your day and thoughts",
  },
  {
    name: "Learn something new",
    xpValue: 15,
    emoji: "🧠",
    description: "Develop new skills and knowledge",
  },
  {
    name: "Take a walk",
    xpValue: 12,
    emoji: "🚶",
    description: "Get some fresh air and movement",
  },
  {
    name: "Eat healthy",
    xpValue: 15,
    emoji: "🥗",
    description: "Nourish your body with nutritious food",
  },
];

export const COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
  "bg-cyan-500",
];

export const XP_FOR_LEVEL = 100;
