"use client";

import Link from "next/link";
import {
    formatDateTime,
    formatLocalDate,
    ISSUE_PRIORITY_LABELS,
    ISSUE_PRIORITY_STYLES,
    ISSUE_STATUS_LABELS,
    ISSUE_STATUS_STYLES,
    ISSUE_TYPE_LABELS,
} from "@/lib/labels";
import { IssueResponse } from "@/types/api";

interface IssueCardProps {
    issue: IssueResponse;
}

function getDeadlineInfo(deadline: string): { text: string; className: string } {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = deadline.split("-").map(Number);
    const target = new Date(year, month - 1, day);
    const diffDays = Math.ceil(
        (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) {
        return {
            text: `Scaduta il ${formatLocalDate(deadline)}`,
            className: "bg-red-100 text-red-700 border-red-200",
        };
    }
    if (diffDays <= 3) {
        return {
            text: `Scade il ${formatLocalDate(deadline)}`,
            className: "bg-amber-100 text-amber-800 border-amber-200",
        };
    }
    return {
        text: `Scadenza: ${formatLocalDate(deadline)}`,
        className: "bg-gray-100 text-gray-700 border-gray-200",
    };
}

export default function IssueCard({ issue }: Readonly<IssueCardProps>) {
    const deadlineInfo = issue.deadline ? getDeadlineInfo(issue.deadline) : null;

    return (
        <Link href={`/issues/${issue.id}`} className="block">
            <article className="border border-gray-200 rounded-lg p-5 bg-white hover:border-blue-400 hover:shadow-sm transition cursor-pointer">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono text-gray-500">
                                #{issue.id}
                            </span>
                            <h2 className="text-lg font-bold text-black">{issue.title}</h2>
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

                            {issue.duplicateOfId !== null && (
                                <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 border border-purple-200 font-semibold">
                                    Duplicato di #{issue.duplicateOfId}
                                </span>
                            )}

                            {deadlineInfo && (
                                <span
                                    className={`px-2 py-0.5 rounded border font-semibold ${deadlineInfo.className}`}
                                >
                                    {deadlineInfo.text}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="text-xs text-gray-500 sm:text-right shrink-0">
                        <div>
                            Segnalata da{" "}
                            <span className="font-semibold text-gray-700">
                                {issue.reporter.name}
                            </span>
                        </div>
                        <div>{formatDateTime(issue.createdAt)}</div>
                        <div className="text-blue-600 font-semibold mt-1">
                            Apri dettaglio &rarr;
                        </div>
                    </div>
                </div>

                <p className="text-sm text-gray-700 mt-3 whitespace-pre-line">
                    {issue.description}
                </p>

                {issue.imageUrl && (
                    <div className="mt-3">
                        <img
                            src={issue.imageUrl}
                            alt={`Allegato issue #${issue.id}`}
                            className="max-h-64 rounded border border-gray-200 object-contain"
                        />
                    </div>
                )}
            </article>
        </Link>
    );
}