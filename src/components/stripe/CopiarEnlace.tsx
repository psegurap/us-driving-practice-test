"use client";

import { EstadoType } from "@/types";
import { LinkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import Link from "next/link";

export default function CopiarEnlace({
    url,
    estado,
}: {
    url: string;
    estado: EstadoType;
}) {
    // Tracks whether the link was just copied so we can show brief visual feedback
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        try {
            // Write the pass URL into the user's system clipboard
            await navigator.clipboard.writeText(url);
            setCopied(true);

            // Reset button label back to default after 2.5 seconds
            setTimeout(() => setCopied(false), 2500);
        } catch {
            // If browser permissions block clipboard access, leave `copied` false
            // so the user can still copy directly from the read-only input box.
            setCopied(false);
        }
    }

    return (
        <div className="sm:ml-40 mt-10">
            <div className="bg-gray-50 sm:px-6 sm:rounded-lg dark:bg-gray-800/50">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        Guarda tu enlace de acceso por 30 días:
                    </h3>
                    <div className="mt-3 max-w-xl text-sm text-gray-500 dark:text-gray-400">
                        <div className="mt-2 grid grid-cols-1">
                            <input
                                type="text"
                                readOnly
                                value={url.toString()}
                                aria-label="30-day pass access link"
                                placeholder="provide link"
                                className="col-start-1 row-start-1 block w-full rounded-md bg-white py-1.5 pr-3 pl-10 text-base text-gray-700 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-cyan-600 sm:pl-9 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-cyan-500"
                            />
                            <LinkIcon
                                aria-hidden="true"
                                className="pointer-events-none col-start-1 row-start-1 ml-3 size-5 self-center text-gray-400 sm:size-4 dark:text-gray-500"
                            />
                        </div>
                    </div>
                    <div className="mt-5 flex gap-5">
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs ring-1 ring-gray-300 ring-inset hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:shadow-none dark:ring-white/5 dark:hover:bg-white/20"
                        >
                            {copied
                                ? "¡Enlace ha sido copiado!"
                                : "Copiar enlace de 30 días"}
                        </button>
                        <Link
                            href={url}
                            className="rounded-md bg-cyan-700 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-cyan-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 dark:bg-cyan-700 dark:hover:bg-cyan-600 dark:focus-visible:outline-cyan-500"
                        >
                            Activar pase de {estado.name} →
                        </Link>
                    </div>
                </div>
            </div>
            <p className="mt-3 text-sm/5 text-gray-500 dark:text-gray-400 px-2">
                No necesitas crear una cuenta. Guarda este enlace o agrégalo a
                tus favoritos para abrir tu pase de {estado.name} en tu celular
                o en otro navegador durante 30 días.
            </p>
        </div>
    );
}
