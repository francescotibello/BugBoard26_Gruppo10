"use client";

import { useState } from "react";
import { ApiError, createUser } from "@/lib/api";
import { Role, UserResponse } from "@/types/api";

interface CreateUserModalProps {
    onClose: () => void;
    onCreated: (user: UserResponse) => void;
    onUnauthorized: () => void;
}

export default function CreateUserModal({
                                            onClose,
                                            onCreated,
                                            onUnauthorized,
                                        }: Readonly<CreateUserModalProps>) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role>("USER");

    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName) {
            setErrorMsg("Il nome è obbligatorio.");
            return;
        }
        if (!trimmedEmail) {
            setErrorMsg("L'email è obbligatoria.");
            return;
        }
        if (!password.trim()) {
            setErrorMsg("La password è obbligatoria.");
            return;
        }

        setSubmitting(true);
        try {
            const created = await createUser({
                name: trimmedName,
                email: trimmedEmail,
                password,
                role,
            });
            onCreated(created);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    onUnauthorized();
                    return;
                }
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore durante la creazione dell'utenza.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h2 className="text-xl font-bold text-black">Nuova utenza</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-sm text-gray-500 hover:text-gray-800"
                    >
                        Chiudi
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {errorMsg && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
                            {errorMsg}
                        </div>
                    )}

                    <div>
                        <label
                            htmlFor="new-user-name"
                            className="block text-sm font-semibold text-gray-800 mb-1"
                        >
                            Nome e cognome
                        </label>
                        <input
                            id="new-user-name"
                            type="text"
                            required
                            placeholder="Es. Mario Rossi"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="new-user-email"
                            className="block text-sm font-semibold text-gray-800 mb-1"
                        >
                            Email
                        </label>
                        <input
                            id="new-user-email"
                            type="email"
                            required
                            placeholder="mario.rossi@bugboard.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="new-user-password"
                            className="block text-sm font-semibold text-gray-800 mb-1"
                        >
                            Password
                        </label>
                        <input
                            id="new-user-password"
                            type="password"
                            required
                            placeholder="Inserisci una password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="new-user-role"
                            className="block text-sm font-semibold text-gray-800 mb-1"
                        >
                            Ruolo
                        </label>
                        <select
                            id="new-user-role"
                            value={role}
                            onChange={(e) => setRole(e.target.value as Role)}
                            className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                        >
                            <option value="USER">Utente normale (USER)</option>
                            <option value="ADMIN">Amministratore (ADMIN)</option>
                        </select>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
                        >
                            Annulla
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 text-sm font-bold bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        >
                            {submitting ? "Creazione..." : "Crea utenza"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}