"use client";

import { useState } from "react";
import { addComment, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/labels";
import { CommentResponse } from "@/types/api";

interface IssueCommentsProps {
    issueId: number;
    comments: CommentResponse[];
    onCommentAdded: (comment: CommentResponse) => void;
    onUnauthorized: () => void;
}

export default function IssueComments({
                                          issueId,
                                          comments,
                                          onCommentAdded,
                                          onUnauthorized,
                                      }: IssueCommentsProps) {
    const [text, setText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        const trimmed = text.trim();
        if (!trimmed) {
            setErrorMsg("Inserisci il testo del commento.");
            return;
        }

        setSubmitting(true);
        try {
            const created = await addComment(issueId, { text: trimmed });
            setText("");
            onCommentAdded(created);
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    onUnauthorized();
                    return;
                }
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore durante l'invio del commento.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="border border-gray-200 rounded-lg p-5 bg-white">
            <h2 className="text-lg font-bold text-black mb-4">
                Commenti ({comments.length})
            </h2>

            {comments.length === 0 ? (
                <p className="text-sm text-gray-500 mb-5">
                    Nessun commento presente per questa segnalazione.
                </p>
            ) : (
                <div className="space-y-3 mb-5">
                    {comments.map((comment) => (
                        <div
                            key={comment.id}
                            className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 mb-2">
                                <div>
                                    <span className="font-semibold text-gray-800">
                                        {comment.authorName}
                                    </span>{" "}
                                    <span>({comment.authorEmail})</span>
                                </div>
                                <span>{formatDateTime(comment.createdAt)}</span>
                            </div>
                            <p className="text-sm text-gray-800 whitespace-pre-line">
                                {comment.text}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 border-t pt-4">
                <label
                    htmlFor="new-comment-text"
                    className="block text-sm font-semibold text-gray-800"
                >
                    Aggiungi un commento
                </label>

                {errorMsg && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
                        {errorMsg}
                    </div>
                )}

                <textarea
                    id="new-comment-text"
                    rows={3}
                    placeholder="Scrivi un aggiornamento o una richiesta di chiarimento..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-black focus:outline-none focus:border-blue-500"
                />

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2 text-sm font-bold bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                        {submitting ? "Invio..." : "Invia commento"}
                    </button>
                </div>
            </form>
        </section>
    );
}