"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, login } from "@/lib/api";
import { getStoredUser, getToken, saveSession } from "@/lib/auth";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (getToken() && getStoredUser()) {
            router.replace("/dashboard");
        }
    }, [router]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);
        setSubmitting(true);

        try {
            const authData = await login({ email: email.trim(), password });
            saveSession(authData);
            router.push("/dashboard");
        } catch (err) {
            if (err instanceof ApiError) {
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore imprevisto durante l'accesso.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-extrabold text-black">BugBoard26</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Accedi per gestire le segnalazioni
                    </p>
                </div>

                {errorMsg && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm text-center font-medium">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-black">
                    <div>
                        <label htmlFor="email" className="block text-sm font-semibold mb-1">
                            Indirizzo Email
                        </label>
                        <input
                            id="email"
                            required
                            type="email"
                            autoComplete="email"
                            placeholder="admin@bugboard.com"
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:border-blue-500"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-semibold mb-1">
                            Password
                        </label>
                        <input
                            id="password"
                            required
                            type="password"
                            autoComplete="current-password"
                            placeholder="Inserisci la password"
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:border-blue-500"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 mt-6"
                    >
                        {submitting ? "Accesso in corso..." : "Accedi"}
                    </button>
                </form>

                <p className="text-xs text-gray-500 text-center mt-6 border-t pt-4">
                    Gli account vengono creati dagli amministratori della piattaforma.
                </p>
            </div>
        </div>
    );
}