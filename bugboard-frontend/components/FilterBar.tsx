"use client";

import {
    ISSUE_PRIORITY_LABELS,
    ISSUE_STATUS_LABELS,
    ISSUE_TYPE_LABELS,
} from "@/lib/labels";
import { IssuePriority, IssueStatus, IssueType } from "@/types/api";

export type SortField =
    | "createdAt"
    | "updatedAt"
    | "deadline"
    | "priority"
    | "status"
    | "type"
    | "title";

export interface FilterState {
    type: IssueType | "";
    status: IssueStatus | "";
    priority: IssuePriority | "";
    sortBy: SortField;
    direction: "asc" | "desc";
    search: string;
}

export const DEFAULT_FILTERS: FilterState = {
    type: "",
    status: "",
    priority: "",
    sortBy: "createdAt",
    direction: "desc",
    search: "",
};

const ISSUE_TYPES: IssueType[] = ["BUG", "FEATURE", "QUESTION", "DOCUMENTATION"];
const ISSUE_STATUSES: IssueStatus[] = ["TODO", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const ISSUE_PRIORITIES: IssuePriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const SORT_OPTIONS: { value: SortField; label: string }[] = [
    { value: "createdAt", label: "Data creazione" },
    { value: "updatedAt", label: "Ultimo aggiornamento" },
    { value: "deadline", label: "Scadenza" },
    { value: "priority", label: "Priorità" },
    { value: "status", label: "Stato" },
    { value: "type", label: "Tipo" },
    { value: "title", label: "Titolo" },
];

interface FilterBarProps {
    filters: FilterState;
    onChange: (next: FilterState) => void;
    totalCount: number;
}

export default function FilterBar({
                                      filters,
                                      onChange,
                                      totalCount,
                                  }: FilterBarProps) {
    const hasActiveFilters =
        filters.type !== "" ||
        filters.status !== "" ||
        filters.priority !== "" ||
        filters.search.trim() !== "" ||
        filters.sortBy !== DEFAULT_FILTERS.sortBy ||
        filters.direction !== DEFAULT_FILTERS.direction;

    const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 text-sm text-black">
                <div className="lg:col-span-2">
                    <label htmlFor="filter-search" className="block text-xs font-semibold text-gray-600 mb-1">
                        Cerca
                    </label>
                    <input
                        id="filter-search"
                        type="text"
                        placeholder="Titolo, descrizione o #ID..."
                        value={filters.search}
                        onChange={(e) => update("search", e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label htmlFor="filter-type" className="block text-xs font-semibold text-gray-600 mb-1">
                        Tipo
                    </label>
                    <select
                        id="filter-type"
                        value={filters.type}
                        onChange={(e) => update("type", e.target.value as IssueType | "")}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-2 focus:outline-none focus:border-blue-500"
                    >
                        <option value="">Tutti</option>
                        {ISSUE_TYPES.map((t) => (
                            <option key={t} value={t}>
                                {ISSUE_TYPE_LABELS[t]}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="filter-status" className="block text-xs font-semibold text-gray-600 mb-1">
                        Stato
                    </label>
                    <select
                        id="filter-status"
                        value={filters.status}
                        onChange={(e) => update("status", e.target.value as IssueStatus | "")}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-2 focus:outline-none focus:border-blue-500"
                    >
                        <option value="">Tutti</option>
                        {ISSUE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {ISSUE_STATUS_LABELS[s]}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="filter-priority" className="block text-xs font-semibold text-gray-600 mb-1">
                        Priorità
                    </label>
                    <select
                        id="filter-priority"
                        value={filters.priority}
                        onChange={(e) => update("priority", e.target.value as IssuePriority | "")}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-2 focus:outline-none focus:border-blue-500"
                    >
                        <option value="">Tutte</option>
                        {ISSUE_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                                {ISSUE_PRIORITY_LABELS[p]}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="filter-sort" className="block text-xs font-semibold text-gray-600 mb-1">
                        Ordina per
                    </label>
                    <div className="flex gap-1">
                        <select
                            id="filter-sort"
                            value={filters.sortBy}
                            onChange={(e) => update("sortBy", e.target.value as SortField)}
                            className="w-full bg-white border border-gray-300 rounded px-2 py-2 focus:outline-none focus:border-blue-500"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() =>
                                update("direction", filters.direction === "desc" ? "asc" : "desc")
                            }
                            title={
                                filters.direction === "desc"
                                    ? "Ordine decrescente (clicca per invertire)"
                                    : "Ordine crescente (clicca per invertire)"
                            }
                            className="bg-white border border-gray-300 rounded px-2.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100 shrink-0"
                        >
                            {filters.direction === "desc" ? "DESC" : "ASC"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
        <span>
          Segnalazioni trovate:{" "}
            <strong className="text-gray-800">{totalCount}</strong>
        </span>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => onChange(DEFAULT_FILTERS)}
                        className="text-blue-600 hover:underline font-semibold"
                    >
                        Reimposta filtri
                    </button>
                )}
            </div>
        </div>
    );
}