"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CreateIssueModal from "@/components/CreateIssueModal";
import CreateUserModal from "@/components/CreateUserModal";
import FilterBar, { DEFAULT_FILTERS, FilterState } from "@/components/FilterBar";
import IssueCard from "@/components/IssueCard";
import { ApiError, getIssues } from "@/lib/api";
import { clearSession, getStoredUser, getToken, isAdminUser } from "@/lib/auth";
import { IssueFilterParams, IssueResponse, UserResponse } from "@/types/api";

const ITEMS_PER_PAGE = 6;

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<UserResponse | null>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    const [issues, setIssues] = useState<IssueResponse[]>([]);
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [loadingIssues, setLoadingIssues] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showCreateUserModal, setShowCreateUserModal] = useState(false);
    const [userCreatedMsg, setUserCreatedMsg] = useState<string | null>(null);

    const loadIssues = useCallback(async () => {
        setLoadingIssues(true);
        setErrorMsg(null);

        const params: IssueFilterParams = {
            sortBy: filters.sortBy,
            direction: filters.direction,
        };
        if (filters.type) params.type = filters.type;
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;

        try {
            const data = await getIssues(params);
            setIssues(data);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    router.replace("/");
                    return;
                }
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore durante il caricamento delle segnalazioni.");
            }
        } finally {
            setLoadingIssues(false);
        }
    }, [
        filters.type,
        filters.status,
        filters.priority,
        filters.sortBy,
        filters.direction,
        router,
    ]);

    useEffect(() => {
        if (!checkingAuth && user) {
            loadIssues();
        }
    }, [checkingAuth, user, loadIssues]);

    const filteredIssues = useMemo(() => {
        const query = filters.search.trim().toLowerCase();
        if (!query) return issues;
        return issues.filter((issue) => {
            const idText = `#${issue.id}`;
            return (
                issue.title.toLowerCase().includes(query) ||
                issue.description.toLowerCase().includes(query) ||
                idText.includes(query)
            );
        });
    }, [issues, filters.search]);

    const totalPages = Math.max(1, Math.ceil(filteredIssues.length / ITEMS_PER_PAGE));

    const paginatedIssues = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredIssues.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredIssues, currentPage]);

    const handleFilterChange = (next: FilterState) => {
        setFilters(next);
        setCurrentPage(1);
    };

    const handleIssueCreated = () => {
        setShowCreateModal(false);
        setCurrentPage(1);
        loadIssues();
    };

    const handleUserCreated = (created: UserResponse) => {
        const roleLabel = created.role === "ADMIN" ? "Amministratore" : "Utente normale";
        setShowCreateUserModal(false);
        setUserCreatedMsg(
            `Utenza creata: ${created.name} (${created.email}) - ${roleLabel}.`
        );
    };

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

    const renderIssuesContent = () => {
        if (loadingIssues) {
            return (
                <div className="py-12 text-center text-gray-500">
                    Caricamento segnalazioni...
                </div>
            );
        }

        if (paginatedIssues.length === 0) {
            return (
                <div className="border border-dashed border-gray-300 rounded-lg p-10 text-center text-gray-500">
                    Nessuna segnalazione corrisponde ai filtri selezionati.
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {paginatedIssues.map((issue) => (
                    <IssueCard key={issue.id} issue={issue} />
                ))}
            </div>
        );
    };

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
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                        {admin && (
                            <button
                                type="button"
                                onClick={() => {
                                    setUserCreatedMsg(null);
                                    setShowCreateUserModal(true);
                                }}
                                className="bg-emerald-600 text-white font-bold px-4 py-2 rounded hover:bg-emerald-700 transition"
                            >
                                Nuovo utente
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="bg-blue-600 text-white font-bold px-4 py-2 rounded hover:bg-blue-700 transition"
                        >
                            Nuova segnalazione
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="bg-red-500 text-white font-bold px-4 py-2 rounded hover:bg-red-600 transition"
                        >
                            Esci
                        </button>
                    </div>
                </div>

                {userCreatedMsg && (
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-4 py-3 rounded mb-4 text-sm flex items-center justify-between">
                        <span>{userCreatedMsg}</span>
                        <button
                            type="button"
                            onClick={() => setUserCreatedMsg(null)}
                            className="underline font-semibold ml-4"
                        >
                            Chiudi
                        </button>
                    </div>
                )}

                <FilterBar
                    filters={filters}
                    onChange={handleFilterChange}
                    totalCount={filteredIssues.length}
                />

                {errorMsg && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm flex items-center justify-between">
                        <span>{errorMsg}</span>
                        <button
                            type="button"
                            onClick={loadIssues}
                            className="underline font-semibold ml-4"
                        >
                            Riprova
                        </button>
                    </div>
                )}

                {renderIssuesContent()}

                {!loadingIssues && totalPages > 1 && (
                    <div className="flex items-center justify-between border-t pt-4 mt-6 text-sm text-gray-600">
                        <span>
                            Pagina <strong>{currentPage}</strong> di{" "}
                            <strong>{totalPages}</strong>
                        </span>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={currentPage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="px-3 py-1.5 border border-gray-300 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Precedente
                            </button>
                            <button
                                type="button"
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="px-3 py-1.5 border border-gray-300 rounded bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Successiva
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {showCreateModal && (
                <CreateIssueModal
                    onClose={() => setShowCreateModal(false)}
                    onCreated={handleIssueCreated}
                    onUnauthorized={() => router.replace("/")}
                />
            )}

            {admin && showCreateUserModal && (
                <CreateUserModal
                    onClose={() => setShowCreateUserModal(false)}
                    onCreated={handleUserCreated}
                    onUnauthorized={() => router.replace("/")}
                />
            )}
        </div>
    );
}