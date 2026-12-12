"use client";

import { useEffect, useState } from "react";
import { ApiError, createIssue } from "@/lib/api";
import { ISSUE_PRIORITY_LABELS, ISSUE_TYPE_LABELS } from "@/lib/labels";
import { IssueCreateRequest, IssuePriority, IssueType } from "@/types/api";

const ISSUE_TYPES: IssueType[] = ["BUG", "FEATURE", "QUESTION", "DOCUMENTATION"];
const ISSUE_PRIORITIES: IssuePriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

interface CreateIssueModalProps {
    onClose: () => void;
    onCreated: () => void;
    onUnauthorized: () => void;
}

export default function CreateIssueModal({
                                             onClose,
                                             onCreated,
                                             onUnauthorized,
                                         }: CreateIssueModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState<IssueType>("BUG");
    const [priority, setPriority] = useState<IssuePriority | "">("");
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageName, setImageName] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !submitting) {
                onClose();
            }
        };
        globalThis.addEventListener("keydown", handleKeyDown);
        return () => globalThis.removeEventListener("keydown", handleKeyDown);
    }, [onClose, submitting]);

    const handleImageFile = (file: File) => {
        setErrorMsg(null);

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setErrorMsg("Formato non supportato. Carica un'immagine PNG, JPG, WEBP o GIF.");
            return;
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
            setErrorMsg("L'immagine supera il limite massimo di 2 MB.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setImageUrl(reader.result);
                setImageName(file.name);
            }
        };
        reader.onerror = () => {
            setErrorMsg("Impossibile leggere il file selezionato.");
        };
        reader.readAsDataURL(file);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleImageFile(file);
        }
        e.target.value = "";
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleImageFile(file);
        }
    };

    const handleRemoveImage = () => {
        setImageUrl(null);
        setImageName(null);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg(null);

        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle || !trimmedDescription) {
            setErrorMsg("Titolo e descrizione sono obbligatori.");
            return;
        }

        const payload: IssueCreateRequest = {
            title: trimmedTitle,
            description: trimmedDescription,
            type,
        };

        if (priority) {
            payload.priority = priority;
        }
        if (imageUrl) {
            payload.imageUrl = imageUrl;
        }

        setSubmitting(true);
        try {
            await createIssue(payload);
            onCreated();
        } catch (err) {
            if (err instanceof ApiError) {
                if (err.status === 401) {
                    onUnauthorized();
                    return;
                }
                setErrorMsg(err.message);
            } else {
                setErrorMsg("Errore durante il salvataggio della segnalazione.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 my-8 text-black">
                <div className="flex items-center justify-between border-b pb-3 mb-4">
                    <h2 className="text-xl font-bold">Nuova segnalazione</h2>
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-800 text-sm font-semibold px-2 py-1"
                    >
                        Chiudi
                    </button>
                </div>

                {errorMsg && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="issue-title" className="block text-sm font-semibold mb-1">
                            Titolo
                        </label>
                        <input
                            id="issue-title"
                            required
                            type="text"
                            placeholder="Riassunto breve del problema o della richiesta"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="issue-type" className="block text-sm font-semibold mb-1">
                                Tipo
                            </label>
                            <select
                                id="issue-type"
                                value={type}
                                onChange={(e) => setType(e.target.value as IssueType)}
                                className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                            >
                                {ISSUE_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {ISSUE_TYPE_LABELS[t]}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="issue-priority" className="block text-sm font-semibold mb-1">
                                Priorità (opzionale)
                            </label>
                            <select
                                id="issue-priority"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as IssuePriority | "")}
                                className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Nessuna</option>
                                {ISSUE_PRIORITIES.map((p) => (
                                    <option key={p} value={p}>
                                        {ISSUE_PRIORITY_LABELS[p]}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="issue-description" className="block text-sm font-semibold mb-1">
                            Descrizione
                        </label>
                        <textarea
                            id="issue-description"
                            required
                            rows={4}
                            placeholder="Descrivi il comportamento riscontrato o i dettagli della segnalazione"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
            <span className="block text-sm font-semibold mb-1">
              Immagine allegata (opzionale)
            </span>

                        {imageUrl ? (
                            <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 space-y-2">
                                <div className="flex items-center justify-between text-xs text-gray-600">
                                    <span className="truncate">{imageName ?? "Immagine caricata"}</span>
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="text-red-600 hover:underline font-semibold ml-3 shrink-0"
                                    >
                                        Rimuovi
                                    </button>
                                </div>
                                <img
                                    src={imageUrl}
                                    alt="Anteprima allegato"
                                    className="max-h-48 rounded border border-gray-200 object-contain"
                                />
                            </div>
                        ) : (
                            <label
                                htmlFor="issue-image-input"
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`block border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${
                                    isDragging
                                        ? "border-blue-500 bg-blue-50"
                                        : "border-gray-300 bg-gray-50 hover:border-gray-400"
                                }`}
                            >
                                <input
                                    id="issue-image-input"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    onChange={handleFileChange}
                                    className="sr-only"
                                />
                                <p className="text-sm font-medium text-gray-700">
                                    Trascina qui un&apos;immagine oppure clicca per selezionarla
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    PNG, JPG, WEBP o GIF fino a 2 MB
                                </p>
                            </label>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold border border-gray-300 rounded bg-white hover:bg-gray-50 disabled:opacity-50"
                        >
                            Annulla
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 text-sm font-bold bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? "Salvataggio..." : "Crea segnalazione"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}