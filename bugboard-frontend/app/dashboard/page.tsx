"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getStoredUser, getToken, isAdminUser } from "@/lib/auth";
import { UserResponse } from "@/types/api";

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<UserResponse | null>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
        const token = getToken();
        const storedUser = getStoredUser();

        if (!token || !storedUser) {
            clearSession();
            router.replace("/");
            return;
        }

        setUser(storedUser);
        setCheckingAuth(false);
    }, [router]);

    const handleLogout = () => {
        clearSession();
        router.push("/");
    };

    if (checkingAuth || !user) {
        return (
            <div className="min-h-screen bg-gray-100 p-8 flex justify-center items-center">
                <div className="text-lg font-semibold text-gray-600">
                    Verifica sessione...
                </div>
            </div>
        );
    }

    const admin = isAdminUser(user);

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8 border-b pb-4">
                    <div>
                        <h1 className="text-3xl font-bold text-black">Bacheca BugBoard26</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Connesso come:{" "}
                            <span className="font-semibold text-blue-600">{user.name}</span>{" "}
                            <span className="text-gray-400">({user.email})</span>
                            {admin && (
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded ml-2 font-bold uppercase">
                  Admin
                </span>
                            )}
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 text-white font-bold px-4 py-2 rounded hover:bg-red-600 transition self-start sm:self-auto"
                    >
                        Esci
                    </button>
                </div>

                <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                    Autenticazione attiva. Nel passo successivo verranno caricati elenco issue, filtri e ordinamento.
                </div>
            </div>
        </div>
    );
}