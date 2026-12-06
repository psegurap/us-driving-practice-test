import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createPassToken } from "@/lib/passToken";
import { CopyPassLinkButton } from "@/components/CopyPassLinkButton";
import { EstadoType } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "",
    description:
        "Practica gratis para el examen de manejo DMV en español. Elige tu estado, responde preguntas reales y prepárate para obtener tu licencia en Estados Unidos.",
};

// In Next.js 15+ App Router, `searchParams` is a Promise that must be awaited
type PageProps = {
    searchParams: Promise<{ session_id?: string }>;
};

// Server Component for `/success?session_id=...`.
// Verifies with Stripe that payment actually succeeded, generates a signed 30-day
// link locked to that state, and shows it to the buyer so they can copy/bookmark it.
export default async function SuccessPage({ searchParams }: PageProps) {
    const { session_id } = await searchParams;

    // Basic sanity check: Stripe Checkout Session IDs start with `cs_`
    if (!session_id || !session_id.startsWith("cs_")) {
        redirect("/");
    }

    // Retrieve the real Checkout Session directly from Stripe's API
    let session;
    try {
        session = await stripe.checkout.sessions.retrieve(session_id, {
            expand: ["line_items.data.price.product"],
        });
    } catch {
        // Invalid or non-existent session ID throws an error in Stripe SDK
        redirect("/");
    }
    console.log(session);

    // `status === "complete"` means checkout finished; `payment_status === "paid"`
    // confirms funds were actually collected. Both are required.
    if (session.status !== "complete" || session.payment_status !== "paid") {
        redirect("/");
    }

    if (!session.metadata?.state) {
        return;
    }

    // Read the state we saved in `metadata` back in `/api/checkout`
    if (!session.metadata?.state) {
        redirect("/");
    }
    const purchasedState: EstadoType = JSON.parse(session.metadata?.state);

    // Mint the HMAC-signed 30-day token using `session.created` as the start time
    const token = createPassToken(session.id, purchasedState, session.created);

    // Build both a relative path (for internal navigation) and full URL (for copying)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const passPath = `/pass?t=${encodeURIComponent(token)}`;
    const fullPassUrl = `${baseUrl}${passPath}`;

    // Convert (session.created + 30 days) from Unix seconds to milliseconds for Date
    const expiresDate = new Date(
        (session.created + 30 * 24 * 60 * 60) * 1000,
    ).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return (
        <section id="success" className="mx-auto max-w-lg p-6">
            <h1 className="text-2xl font-bold">
                ¡Pago confirmado! ({purchasedState.name})
            </h1>

            <p className="mt-2 text-sm text-gray-700">
                Receipt sent to{" "}
                <strong>{session.customer_details?.email}</strong>. Your{" "}
                <strong>{purchasedState.name}</strong> 30-day pass expires on{" "}
                <strong>{expiresDate}</strong>.
            </p>

            <div className="mt-6 rounded-lg border p-4">
                <p className="text-sm font-semibold">
                    Save your 30-day access link (Guarda este enlace):
                </p>

                {/* Read-only input displays the full shareable/bookmarkable pass URL */}
                <input
                    type="text"
                    readOnly
                    value={fullPassUrl}
                    aria-label="30-day pass access link"
                    className="mt-2 w-full rounded border bg-gray-50 p-2 text-xs font-mono"
                />

                <div className="mt-4 flex flex-wrap items-center gap-3">
                    {/* Client button that copies `fullPassUrl` to the user's clipboard */}
                    <CopyPassLinkButton url={fullPassUrl} />

                    {/* Clicking this visits `/pass?t=...`, which sets the HttpOnly cookie
              and redirects the buyer straight into their state's page */}
                    <a
                        href={passPath}
                        className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
                    >
                        Activate {purchasedState.name} Pass →
                    </a>
                </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
                No account or database required. Save or bookmark this link to
                open your {purchasedState.name} pass on your phone or another
                browser for 30 days.
            </p>
        </section>
    );
}
