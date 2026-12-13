"use client";

import { formatDateTime } from "@/lib/labels";
import { IssueHistoryResponse } from "@/types/api";

interface IssueHistoryListProps {
    history: IssueHistoryResponse[];
}

export default function IssueHistoryList({ history }: IssueHistoryListProps) {
    return (
        <section className="border border-gray-200 rounded-lg p-5 bg-white">
            <h2 className="text-lg font-bold text-black mb-4">
                Cronologia modifiche ({history.length})
            </h2>

            {history.length === 0 ? (
                <p className="text-sm text-gray-500">
                    Nessun evento registrato nella cronologia.
                </p>
            ) : (
                <ol className="relative border-l-2 border-gray-200 ml-2 space-y-4">
                    {history.map((entry) => (
                        <li key={entry.id} className="pl-4 relative">
                            <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-blue-600 border-2 border-white" />
                            <p className="text-sm font-medium text-gray-900">
                                {entry.actionDescription}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                <span className="font-semibold text-gray-700">
                                    {entry.actorName}
                                </span>{" "}
                                ({entry.actorEmail})
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                                {formatDateTime(entry.timestamp)}
                            </p>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}