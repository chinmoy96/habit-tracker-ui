"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export interface UserData {
    id: string;
    email: string;
    name: string;
    githubId: string;
    githubImage: string;
    totalXP: number;
    level: number;
    habitsCount: number;
    totalCompletions: number;
    createdAt: string;
    updatedAt: string;
}

export interface Habit {
    id: string;
    name: string;
    description?: string;
    xpValue: number;
    color: string;
    createdAt: string;
    updatedAt?: string;
    isCompleted?: boolean; // For tracking completion status in the UI
    habitCategory?: string; // Optional category association
    categoryId?: string; // Optional category ID for API interactions
}

export interface HabitCategory {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    updatedAt?: string;
}

export interface Completion {
    id: string;
    habitId: string;
    date: string;
    createdAt?: string;
}
export interface Goal {
    id: string;
    name: string;
    description?: string;
    xp_value: number;
    category_id?: string;
    due_date?: string;
    is_completed: boolean;
    completed_at?: string;
    created_at: string;
}

export interface Task {
    id: string;
    name: string;
    xp_value: number;
    task_date: string;
    is_completed: boolean;
    completed_at?: string;
    created_at: string;
}

interface UserContextType {
    user: UserData | null;
    habits: Habit[];
    completions: Completion[];
    habitCategories: HabitCategory[];
    loading: boolean;
    error: string | null;
    goals: Goal[];
    tasks: Task[];

    getTasksForDate: (date?: string) => Promise<Task[]>;
    createTask: (task: {
        name: string;
        xpValue: number;
        taskDate: string;
    }) => Promise<Task>;
    deleteTask: (id: string) => Promise<void>;
    completeTask: (id: string) => Promise<Task>;
    getGoals: () => Promise<Goal[]>;
    createGoal: (goal: {
        name: string;
        description?: string;
        xpValue: number;
        categoryId?: string;
        dueDate?: string;
    }) => Promise<Goal>;

    deleteGoal: (id: string) => Promise<void>;
    completeGoal: (id: string) => Promise<any>;
    refetch: () => Promise<void>;
    updateUserName: (name: string) => Promise<void>;
    getCategoriesStats: () => Promise<void>;

    // Habits API methods
    createHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => Promise<Habit>;
    updateHabit: (id: string, updates: Partial<Habit>) => Promise<Habit>;
    deleteHabit: (id: string) => Promise<void>;
    getHabits: () => Promise<Habit[]>;
    gethabitsByDate: (date: string) => Promise<Habit[]>;

    getHabitCategories: () => Promise<HabitCategory[]>;

    // Completions API methods
    completeHabit: (habitId: string, date: string) => Promise<Completion>;
    removeCompletion: (completionId: string) => Promise<void>;
    getCompletions: (startDate?: string, endDate?: string) => Promise<Completion[]>;
    getHabitCompletions: (habitId: string) => Promise<Completion[]>;
    removeCompletionByHabitAndDate: (habitId: string, date: string) => Promise<void>;

    // Stats API methods
    getHabitStats: (habitId: string) => Promise<any>;
    getCalendarData: (year?: number, month?: number) => Promise<any>;
    getMonthlyInsights: (year: number, month: number) => Promise<any>;
    getMonthlySummary: (year: number, month: number, hiddenHabits?: string[]) => Promise<any>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);
const API_BASE = "https://habit-tracker-api-l0yt.onrender.com";

export function UserProvider({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession();
    const [user, setUser] = useState<UserData | null>(null);
    const [habits, setHabits] = useState<Habit[]>([]);
    const [habitCategories, setHabitCategories] = useState<HabitCategory[]>([]);
    const [completions, setCompletions] = useState<Completion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);

    const getHeaders = (userId?: string) => ({
        "Content-Type": "application/json",
        "x-user-id": userId || user?.id || "",
    });

    const fetchUser = async () => {
        if (!session?.user?.email) {
            setLoading(false);
            return null;
        }

        try {
            setLoading(true);
            setError(null);

            // Use email for initial auth/user call
            const response = await fetch(`${API_BASE}/api/auth/user`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-id": session.user.email,
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch user: ${response.statusText}`);
            }

            const result = await response.json();
            setUser(result.data);
            return result.data;  // Return user data
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            setError(errorMessage);
            console.error("Error fetching user:", errorMessage);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const getMonthlyInsights = async (year: number, month: number) => {
        if (!user) throw new Error("User not found for fetching monthly insights");
        const response = await fetch(`${API_BASE}/api/monthly-insights?year=${year}&month=${month}`, {
            method: "GET",
            headers: getHeaders(user.id),
        });
        if (!response.ok) throw new Error("Failed to fetch monthly insights");
        const result = await response.json();
        return result.data;
    }

    // ----------------------
    // DAILY TASKS API
    // ----------------------

    const getTasksForDate = async (date?: string, userId?: string) => {
        const query = date ? `?date=${date}` : "";

        const response = await fetch(`${API_BASE}/api/daily-tasks${query}`, {
            method: "GET",
            headers: getHeaders(userId),
        });

        if (!response.ok) throw new Error("Failed to fetch tasks");

        const result = await response.json();
        setTasks(result.data);
        return result.data;
    };

    const createTask = async (task: {
        name: string;
        xpValue: number;
        taskDate: string;
    }) => {

        // Optimistic update
        const tempTask: Task = {
            id: `temp-${Date.now()}`,
            name: task.name,
            xp_value: task.xpValue,
            task_date: task.taskDate,
            is_completed: false,
            created_at: new Date().toISOString(),
        };

        setTasks(prev => [tempTask, ...prev]);

        try {
            const response = await fetch(`${API_BASE}/api/daily-tasks`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(task),
            });

            if (!response.ok) throw new Error("Failed to create task");

            const result = await response.json();

            // Replace temp with real
            setTasks(prev =>
                prev.map(t => t.id === tempTask.id ? result.data : t)
            );

            return result.data;

        } catch (error) {
            // Rollback
            setTasks(prev => prev.filter(t => t.id !== tempTask.id));
            throw error;
        }
    };

    const completeTask = async (id: string) => {

        // Optimistic update
        setTasks(prev =>
            prev.map(task =>
                task.id === id
                    ? { ...task, is_completed: true }
                    : task
            )
        );

        try {
            const response = await fetch(`${API_BASE}/api/daily-tasks/${id}/complete`, {
                method: "POST",
                headers: getHeaders(),
            });

            if (!response.ok) throw new Error("Failed to complete task");

            const result = await response.json();

            await fetchUser(); // XP updated

            return result.data;

        } catch (error) {
            // Rollback
            setTasks(prev =>
                prev.map(task =>
                    task.id === id
                        ? { ...task, is_completed: false }
                        : task
                )
            );
            throw error;
        }
    };

    const deleteTask = async (id: string) => {

        // Optimistic remove
        const previous = tasks;
        setTasks(prev => prev.filter(task => task.id !== id));

        try {
            const response = await fetch(`${API_BASE}/api/daily-tasks/${id}`, {
                method: "DELETE",
                headers: getHeaders(),
            });

            if (!response.ok) throw new Error("Failed to delete task");

        } catch (error) {
            // Rollback
            setTasks(previous);
            throw error;
        }
    };

    const getGoals = async (userId?: string) => {
        const response = await fetch(`${API_BASE}/api/goals`, {
            method: "GET",
            headers: getHeaders(userId),
        });

        if (!response.ok) throw new Error("Failed to fetch goals");

        const result = await response.json();
        setGoals(result.data);
        return result.data;
    };
    const createGoal = async (goal: {
        name: string;
        description?: string;
        xpValue: number;
        categoryId?: string;
        dueDate?: string;
    }) => {
        const response = await fetch(`${API_BASE}/api/goals`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(goal),
        });

        if (!response.ok) throw new Error("Failed to create goal");

        const result = await response.json();

        await getGoals();
        await fetchUser(); // XP updated

        return result.data;
    };
    const completeGoal = async (id: string) => {
        const response = await fetch(`${API_BASE}/api/goals/${id}/complete`, {
            method: "POST",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to complete goal");

        const result = await response.json();

        await getGoals();
        await fetchUser(); // XP increased

        return result.data;
    };
    const deleteGoal = async (id: string) => {
        const response = await fetch(`${API_BASE}/api/goals/${id}`, {
            method: "DELETE",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to delete goal");

        await getGoals();
    };

    const getMonthlySummary = async (year: number, month: number, hiddenHabits?: string[]) => {
        if (!user) throw new Error("User not found for fetching monthly summary");
        const response = await fetch(`${API_BASE}/api/monthly-summary?year=${year}&month=${month}${hiddenHabits ? `&hiddenHabitIds=${hiddenHabits.join(',')}` : ''}`, {
            method: "GET",
            headers: getHeaders(user.id),
        });
        if (!response.ok) throw new Error("Failed to fetch monthly summary");
        const result = await response.json();
        return result.data;
    }

    // Habit Category API methods 

    const getCategoriesStats = async () => {
        const userData = await fetchUser();
        // if (!userData) throw new Error("User not found for fetching categories stats");
        const response = await fetch(`${API_BASE}/api/habit-categories-xp`, {
            method: "GET",
            headers: getHeaders(userData.id),
        });
        if (!response.ok) throw new Error("Failed to fetch categories stats");
        const result = await response.json();
        return result.data;
    }

    const getHabitCategories = async (userId?: string) => {
        const response = await fetch(`${API_BASE}/api/habit-categories`, {
            method: "GET",
            headers: getHeaders(userId),
        });
        if (!response.ok) throw new Error("Failed to fetch habit categories");
        const result = await response.json();
        setHabitCategories(result.data);
        return result.data;
    }

    // Habits API methods
    const createHabit = async (habit: Omit<Habit, 'id' | 'createdAt'>) => {
        const response = await fetch(`${API_BASE}/api/habits`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(habit),
        });

        if (!response.ok) throw new Error("Failed to create habit");
        const result = await response.json();

        // Refetch habits and user to get updated counts
        await getHabits();
        await fetchUser();
        return result.data;
    };

    const updateHabit = async (id: string, updates: Partial<Habit>) => {
        const response = await fetch(`${API_BASE}/api/habits/${id}`, {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify(updates),
        });

        if (!response.ok) throw new Error("Failed to update habit");
        const result = await response.json();

        await getHabits();
        await fetchUser();
        return result.data;
    };

    const deleteHabit = async (id: string) => {
        const response = await fetch(`${API_BASE}/api/habits/${id}`, {
            method: "DELETE",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to delete habit");
        await getHabits();
        await fetchUser();
    };

    const gethabitsByDate = async (date: string, userId?: string) => {
        const response = await fetch(`${API_BASE}/api/habits/${date}`, {
            method: "GET",
            headers: getHeaders(userId),
        });
        if (!response.ok) throw new Error("Failed to fetch habits for date");

        const allHabits = await getHabits(userId);
        const habitsCategories = await getHabitCategories(userId);

        const result = await response.json();
        const modifiedHabits = allHabits.map((habit: Habit) => {
            const isCompleted = result.data.some((comp: Completion) => comp.id === habit.id);
            const category = habitsCategories.find((cat: HabitCategory) => cat.id === habit.habitCategory);
            return { ...habit, isCompleted, habitCategory: category ? category.name : undefined };
        });
        setHabits(modifiedHabits);
        return modifiedHabits;
    }

    const getHabits = async (userId?: string) => {
        const response = await fetch(`${API_BASE}/api/habits`, {
            method: "GET",
            headers: getHeaders(userId),
        });

        if (!response.ok) throw new Error("Failed to fetch habits");
        const result = await response.json();
        setHabits(result.data);
        return result.data;
    };


    // Completions API methods
    const completeHabit = async (habitId: string, date: string) => {
        const response = await fetch(`${API_BASE}/api/completions`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ habitId, date }),
        });

        if (!response.ok) throw new Error("Failed to complete habit");
        const result = await response.json();

        await getCompletions();
        await fetchUser();
        return result.data;
    };

    const removeCompletion = async (completionId: string) => {
        const response = await fetch(`${API_BASE}/api/completions/${completionId}`, {
            method: "DELETE",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to remove completion");
        await getCompletions();
        await fetchUser();
    };

    const formatDate = (date: string) => {
        const completionDate = new Date(date).toLocaleDateString('en-CA'); // Format as YYYY-MM-DD
        // completionDate.setHours(0, 0, 0, 0);
        // const ft= completionDate.toISOString().split('T')[0];
        console.log("Formatted date:", completionDate, "from original date:", date);
        return completionDate;
    }

    const removeCompletionByHabitAndDate = async (habitId: string, date: string) => {
        console.log("Removing completion for habitId:", habitId, "and date:", date, completions);
        const completionId = completions.find(c => c.habitId === habitId && formatDate(c.date) === date)?.id;
        console.log("Found completionId to remove:", completionId);
        if (!completionId) throw new Error("Completion not found for habit and date");
        await removeCompletion(completionId);
    };

    const updateUserName = async (name: string) => {
        if (!user) throw new Error("User not found");
        const response = await fetch(`${API_BASE}/api/users/profile/${user.id}`, {
            method: "PUT",
            headers: getHeaders(),
            body: JSON.stringify({ name }),
        });

        if (!response.ok) throw new Error("Failed to update user name");
        const result = await response.json();
        setUser(result.data);
    };

    const getCompletions = async (startDate?: string, endDate?: string, userId?: string) => {
        const params = new URLSearchParams();
        if (startDate) params.append("startDate", startDate);
        if (endDate) params.append("endDate", endDate);

        const response = await fetch(`${API_BASE}/api/completions?${params}`, {
            method: "GET",
            headers: getHeaders(userId),
        });

        if (!response.ok) throw new Error("Failed to fetch completions");
        const result = await response.json();
        setCompletions(result.data);
        return result.data;
    };

    const getHabitCompletions = async (habitId: string) => {
        const response = await fetch(`${API_BASE}/api/completions/${habitId}`, {
            method: "GET",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to fetch habit completions");
        const result = await response.json();
        return result.data;
    };


    const getHabitStats = async (habitId: string) => {
        const response = await fetch(`${API_BASE}/api/stats/habits/${habitId}`, {
            method: "GET",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to fetch habit stats");
        const result = await response.json();
        return result.data;
    };

    const getCalendarData = async (year?: number, month?: number) => {
        const params = new URLSearchParams();
        if (year) params.append("year", year.toString());
        if (month) params.append("month", month.toString());

        const response = await fetch(`${API_BASE}/api/stats/calendar?${params}`, {
            method: "GET",
            headers: getHeaders(),
        });

        if (!response.ok) throw new Error("Failed to fetch calendar data");
        const result = await response.json();
        return result.data;
    };

    // Fetch user, habits, and completions when session changes
    useEffect(() => {
        const initializeUser = async () => {
            if (session?.user?.email) {
                const userData = await fetchUser();  // Get user data
                if (userData?.id) {
                    await getHabits(userData.id);  // Pass userId directly
                    await gethabitsByDate(new Date().toISOString().split("T")[0], userData.id);
                    await getCompletions(undefined, undefined, userData.id);  // Pass userId directly
                    await getGoals(userData.id);
                }
            } else {
                setUser(null);
                setHabits([]);
                setCompletions([]);
                setLoading(false);
            }
        };

        initializeUser();
    }, [session?.user?.email]);

    return (
        <UserContext.Provider
            value={{
                user,
                habits,
                completions,
                loading,
                habitCategories,
                error,
                goals,
                tasks,
                // Task APIs
                getTasksForDate,
                createTask,
                deleteTask,
                completeTask,

                refetch: fetchUser,
                createHabit,
                updateHabit,
                deleteHabit,
                getHabits,
                gethabitsByDate,
                completeHabit,
                removeCompletion,
                getCompletions,
                getHabitCompletions,
                getHabitStats,
                getCalendarData,
                removeCompletionByHabitAndDate,
                updateUserName,
                getHabitCategories,
                getCategoriesStats,
                getMonthlyInsights,
                getMonthlySummary,
                getGoals,
                createGoal,
                deleteGoal,
                completeGoal,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error("useUser must be used within UserProvider");
    }
    return context;
}


