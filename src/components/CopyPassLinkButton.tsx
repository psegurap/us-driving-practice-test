"use client";

import { useState } from "react";

type Props = {
    url: string; // The full `/pass?t=...` URL generated on `/success`
};

// Small client button so buyers on `/success` can copy their 30-day link with one tap.
// Needs `"use client"` because it uses React state (`useState`) and browser clipboard APIs.
export function CopyPassLinkButton({ url }: Props) {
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
        <button
            type="button"
            onClick={handleCopy}
            className="rounded border px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
            {copied ? "Copied! / ¡Copiado!" : "Copy 30-Day Link"}
        </button>
    );
}
