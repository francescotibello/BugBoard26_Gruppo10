"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError, markIssueAsDuplicate, setIssueDeadline } from "@/lib/api";
import { formatLocalDate, ISSUE_STATUS_LABELS } from "@/lib/labels";
import { IssueResponse } from "@/types/api";

interface IssueAdminActionsProps {
    issue: IssueResponse;
    candidateIssues: IssueResponse[];
    onIssueUpdated: (updated: IssueResponse) => void;
    onUnauthorized: () => void;
}

export default function IssueAdminActions({
                                              issue,
                                              candidateIssues,
                                              onIssueUpdated,
                                              onUnauthorized,
                                          }: Readonly<IssueAdminActionsProps>) {
    const [deadline, setDeadline] = useState(issue.deadline ?? "");
    const [savingDeadline, setSavingDeadline] = useState(false);
    const [deadlineError, setDeadlineError] = useState<string | null>(null);
    const [deadlineSuccess, setDeadlineSuccess] = useState<string | null>(null);

    const availableOriginals = candidateIssues.filter((item) => item.id !== issue.id);
    const [originalId, setOriginalId] = useState("");
    const [savingDuplicate, setSavingDuplicate] = useState(false);
    const [duplicateError, setDuplicateError] = useState<string | null>(null);
    const [duplicateSuccess, setDuplicateSuccess] = useState<string | null>(null);

    useEffect(() => {
        setDeadline(issue.deadline ?? "");
    }, [issue.deadline]);

    const handleDeadlineSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setDeadlineError(null);
        setDeadlineSuccess(null);

        if (!deadline) {
            setDeadlineError("Seleziona una data di scadenza.");
            return;
        }

        setSavingDeadline(true);
        try {
            const updated = await setIssueDeadline(issue.id, deadline);
            setDeadlineSuccess(
                `Scadenza impostata al ${formatLocalDate(updated.deadline)}.`
            );
            onIssueUpdated(updated);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    onUnauthorized();
                    return;
                }
                setDeadlineError(err.message);
            } else {
                setDeadlineError("Errore durante il salvataggio della scadenza.");
            }
        } finally {
            setSavingDeadline(false);
        }
    };

    const handleDuplicateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setDuplicateError(null);
        setDuplicateSuccess(null);

        const parsedOriginalId = Number(originalId);
        if (!parsedOriginalId || parsedOriginalId === issue.id) {
            setDuplicateError("Seleziona una segnalazione originale valida.");
            return;
        }

        setSavingDuplicate(true);
        try {
            const updated = await markIssueAsDuplicate(issue.id, parsedOriginalId);
            setDuplicateSuccess(
                `Segnalazione contrassegnata come duplicato di #${parsedOriginalId} e chiusa.`
            );
            setOriginalId("");
            onIssueUpdated(updated);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    onUnauthorized();
                    return;
                }
                setDuplicateError(err.message);
            } else {
                setDuplicateError("Errore durante la marcatura come duplicato.");
            }
        } finally {
            setSavingDuplicate(false);
        }
    };

    let deadlineButtonLabel = "Imposta scadenza";
    if (savingDeadline) {
        deadlineButtonLabel = "Salvataggio...";
    } else if (issue.deadline) {
        deadlineButtonLabel = "Aggiorna scadenza";
    }

    const renderDuplicateSection = () => {
        if (issue.duplicateOfId !== null) {
            return (
                <div className="bg-purple-50 border border-purple-200 rounded p-3 text-sm text-purple-900">
                    Questa segnalazione è già contrassegnata come duplicato di{" "}
                    <Link
                        href={`/issues/${issue.duplicateOfId}`}
                        className="font-bold underline"
                    >
                        #{issue.duplicateOfId}
                    </Link>
                    .
                </div>
            );
        }

        if (availableOriginals.length === 0) {
            return (
                <p className="text-xs text-gray-600">
                    Non sono presenti altre segnalazioni da indicare come originali.
                </p>
            );
        }

        return (
            <form onSubmit={handleDuplicateSubmit} className="space-y-3">
                <select
                    aria-label="Segnalazione originale"
                    value={originalId}
                    onChange={(e) => setOriginalId(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                >
                    <option value="">Seleziona segnalazione originale...</option>
                    {availableOriginals.map((item) => (
                        <option key={item.id} value={item.id}>
                            #{item.id} - {item.title} ({ISSUE_STATUS_LABELS[item.status]})
                        </option>
                    ))}
                </select>

                <p className="text-xs text-gray-600">
                    Contrassegnare una segnalazione come duplicato comporta la sua chiusura immediata.
                </p>

                {duplicateError && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-xs">
                        {duplicateError}
                    </div>
                )}
                {duplicateSuccess && (
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-3 py-2 rounded text-xs">
                        {duplicateSuccess}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={savingDuplicate || !originalId}
                    className="px-4 py-2 text-sm font-bold bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    {savingDuplicate ? "Salvataggio..." : "Conferma duplicato"}
                </button>
            </form>
        );
    };

    return (
        <section className="border border-blue-200 rounded-lg p-5 bg-blue-50/50 space-y-5">
            <div className="flex items-center justify-between border-b border-blue-200 pb-3">
                <h2 className="text-lg font-bold text-black">Azioni amministratore</h2>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded font-bold uppercase">
                    Admin
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <form onSubmit={handleDeadlineSubmit} className="space-y-3">
                    <div>
                        <label
                            htmlFor="issue-deadline-input"
                            className="block text-sm font-semibold text-gray-800 mb-1"
                        >
                            Scadenza risoluzione
                        </label>
                        <input
                            id="issue-deadline-input"
                            type="date"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {deadlineError && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-xs">
                            {deadlineError}
                        </div>
                    )}
                    {deadlineSuccess && (
                        <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-3 py-2 rounded text-xs">
                            {deadlineSuccess}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={savingDeadline}
                        className="px-4 py-2 text-sm font-bold bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        {deadlineButtonLabel}
                    </button>
                </form>

                <div className="space-y-3">
                    <p className="text-sm font-semibold text-gray-800">
                        Segna come duplicato
                    </p>
                    {renderDuplicateSection()}
                </div>
            </div>
        </section>
    );
}