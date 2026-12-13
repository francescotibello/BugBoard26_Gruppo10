"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import IssueAdminActions from "@/components/IssueAdminActions";
import IssueComments from "@/components/IssueComments";
import IssueHistoryList from "@/components/IssueHistoryList";
import {
    ApiError,
    getComments,
    getHistory,
    getIssue,
    getIssues,
} from "@/lib/api";
import { clearSession, getStoredUser, getToken, isAdminUser } from "@/lib/auth";
import {
    formatDateTime,
    formatLocalDate,
    ISSUE_PRIORITY_LABELS,
    ISSUE_PRIORITY_STYLES,
    ISSUE_STATUS_LABELS,
    ISSUE_STATUS_STYLES,
    ISSUE_TYPE_LABELS,
} from "@/lib/labels";
import {
    CommentResponse,
    IssueHistoryResponse,
    IssueResponse,
    UserResponse,
} from "@/types/api";

export default function IssueDetailPage() {
    const router = useRouter();
    const params = useParams<{ id: string }>();
    const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
    const issueId = Number(rawId);
    const hasValidId = Number.isInteger(issueId) && issueId > 0;

    const [user, setUser] = useState<UserResponse | null>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    const [issue, setIssue] = useState<IssueResponse | null>(null);
    const [comments, setComments] = useState<CommentResponse[]>([]);
    const [history, setHistory] = useState<IssueHistoryResponse[]>([]);
    const [candidateIssues, setCandidateIssues] = useState<IssueResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

    const handleUnauthorized = useCallback(() => {
        clearSession();
        router.replace("/");
    }, [router]);

    const loadDetail = useCallback(async () => {
        if (!hasValidId) {
            setErrorMsg("Identificativo segnalazione non valido.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setErrorMsg(null);

        try {
            const [issueData, commentsData, historyData] = await Promise.all([
                getIssue(issueId),
                getComments(issueId),
                getHistory(issueId),
            ]);
            setIssue(issueData);
            setComments(commentsData);
            setHistory(historyData);

            if (user && isAdminUser(user)) {
                try {
                    const allIssues = await getIssues({
                        sortBy: "createdAt",
                        direction: "desc",
                    });
                    setCandidateIssues(allIssues);
                } catch {
                    setCandidateIssues([]);
                }
            }
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    handleUnauthorized();
                    return;
                }
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore durante il caricamento del dettaglio segnalazione.");
            }
        } finally {
            setLoading(false);
        }
    }, [hasValidId, issueId, user, handleUnauthorized]);

    useEffect(() => {
        if (!checkingAuth && user) {
            loadDetail();
        }
    }, [checkingAuth, user, loadDetail]);

    const refreshHistory = useCallback(async () => {
        if (!hasValidId) return;
        try {
            const historyData = await getHistory(issueId);
            setHistory(historyData);
        } catch {
            // Mantiene lo storico attuale se il ricaricamento fallisce
        }
    }, [hasValidId, issueId]);

    const handleCommentAdded = (created: CommentResponse) => {
        setComments((prev) => [...prev, created]);
        refreshHistory();
    };

    const handleIssueUpdated = (updated: IssueResponse) => {
        setIssue(updated);
        refreshHistory();
    };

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

    const renderDetailContent = () => {
        if (loading) {
            return (
                <div className="py-12 text-center text-gray-500">
                    Caricamento segnalazione...
                </div>
            );
        }

        if (errorMsg || !issue) {
            return (
                <div className="mt-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm flex items-center justify-between">
                    <span>{errorMsg ?? "Segnalazione non trovata."}</span>
                    <button
                        type="button"
                        onClick={loadDetail}
                        className="underline font-semibold ml-4"
                    >
                        Riprova
                    </button>
                </div>
            );
        }

        return (
            <div className="mt-6 space-y-6">
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-mono text-gray-500">
                            #{issue.id}
                        </span>
                        <h1 className="text-2xl font-bold text-black">
                            {issue.title}
                        </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold border border-gray-200">
                            {ISSUE_TYPE_LABELS[issue.type]}
                        </span>

                        <span
                            className={`px-2 py-0.5 rounded font-semibold border ${
                                ISSUE_STATUS_STYLES[issue.status]
                            }`}
                        >
                            {ISSUE_STATUS_LABELS[issue.status]}
                        </span>

                        {issue.priority && (
                            <span
                                className={`px-2 py-0.5 rounded font-semibold ${
                                    ISSUE_PRIORITY_STYLES[issue.priority]
                                }`}
                            >
                                Priorità: {ISSUE_PRIORITY_LABELS[issue.priority]}
                            </span>
                        )}

                        {issue.deadline && (
                            <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800 border border-gray-300 font-semibold">
                                Scadenza: {formatLocalDate(issue.deadline)}
                            </span>
                        )}

                        {issue.duplicateOfId !== null && (
                            <Link
                                href={`/issues/${issue.duplicateOfId}`}
                                className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 font-semibold hover:underline"
                            >
                                Duplicato di #{issue.duplicateOfId}
                            </Link>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded p-3">
                        <div>
                            Segnalata da:{" "}
                            <span className="font-semibold text-gray-800">
                                {issue.reporter.name}
                            </span>
                        </div>
                        <div>
                            Creata il:{" "}
                            <span className="font-semibold text-gray-800">
                                {formatDateTime(issue.createdAt)}
                            </span>
                        </div>
                        <div>
                            Ultimo aggiornamento:{" "}
                            <span className="font-semibold text-gray-800">
                                {formatDateTime(issue.updatedAt)}
                            </span>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h2 className="text-sm font-semibold text-gray-800 mb-1">
                            Descrizione
                        </h2>
                        <p className="text-sm text-gray-800 whitespace-pre-line">
                            {issue.description}
                        </p>
                    </div>

                    {issue.imageUrl && (
                        <div className="pt-2">
                            <h2 className="text-sm font-semibold text-gray-800 mb-2">
                                Immagine allegata
                            </h2>
                            <img
                                src={issue.imageUrl}
                                alt={`Allegato segnalazione #${issue.id}`}
                                className="max-h-96 rounded border border-gray-200 object-contain"
                            />
                        </div>
                    )}
                </div>

                {admin && (
                    <IssueAdminActions
                        issue={issue}
                        candidateIssues={candidateIssues}
                        onIssueUpdated={handleIssueUpdated}
                        onUnauthorized={handleUnauthorized}
                    />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <IssueComments
                            issueId={issue.id}
                            comments={comments}
                            onCommentAdded={handleCommentAdded}
                            onUnauthorized={handleUnauthorized}
                        />
                    </div>
                    <div>
                        <IssueHistoryList history={history} />
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4">
                        <div className="space-y-1">
                            <Link
                                href="/dashboard"
                                className="inline-block text-sm font-semibold text-blue-600 hover:underline"
                            >
                                &larr; Torna alla bacheca
                            </Link>
                            <p className="text-xs text-gray-500">
                                Connesso come:{" "}
                                <span className="font-semibold text-gray-800">{user.name}</span>{" "}
                                ({user.email})
                                {admin && (
                                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded ml-2 font-bold uppercase">
                                        Admin
                                    </span>
                                )}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="bg-red-500 text-white font-bold px-4 py-2 rounded hover:bg-red-600 transition self-start sm:self-auto"
                        >
                            Esci
                        </button>
                    </div>

                    {renderDetailContent()}
                </div>
            </div>
        </div>
    );
}