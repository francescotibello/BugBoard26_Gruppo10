"use client";

import { useState } from "react";
import { ApiError, createUser } from "@/lib/api";
import { Role, UserResponse } from "@/types/api";

const EMAIL_DOMAIN = "@bugboard.com";
const LOCAL_PART_REGEX = /^[a-z0-9]+([._-][a-z0-9]+)*$/;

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
    const [emailPrefix, setEmailPrefix] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role>("USER");

    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        const trimmedName = name.trim();
        let normalizedPrefix = emailPrefix.trim().toLowerCase();
        if (normalizedPrefix.endsWith(EMAIL_DOMAIN)) {
            normalizedPrefix = normalizedPrefix.slice(0, -EMAIL_DOMAIN.length);
        }

        if (!trimmedName) {
            setErrorMsg("Il nome è obbligatorio.");
            return;
        }
        if (!normalizedPrefix) {
            setErrorMsg("Lo username email è obbligatorio.");
            return;
        }
        if (!LOCAL_PART_REGEX.test(normalizedPrefix)) {
            setErrorMsg(
                "Inserisci solo la parte iniziale dell'email (lettere, numeri, punti, trattini o underscore)."
            );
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
                email: normalizedPrefix,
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
                            Email aziendale
                        </label>
                        <div className="flex items-stretch border border-gray-300 rounded overflow-hidden focus-within:border-blue-500">
                            <input
                                id="new-user-email"
                                type="text"
                                required
                                autoComplete="off"
                                placeholder="mario.rossi"
                                value={emailPrefix}
                                onChange={(e) => setEmailPrefix(e.target.value)}
                                className="flex-1 min-w-0 px-3 py-2 text-sm text-black focus:outline-none"
                            />
                            <span className="flex items-center px-3 bg-gray-100 border-l border-gray-300 text-sm text-gray-600 select-none">
                                {EMAIL_DOMAIN}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            Inserisci solo il nome utente (lettere, numeri, punti, trattini o underscore).
                        </p>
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