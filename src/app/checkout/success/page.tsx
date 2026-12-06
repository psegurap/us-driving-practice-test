import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createPassToken } from "@/lib/passToken";
import { EstadoType } from "@/types";
import type { Metadata } from "next";
import Stripe from "stripe";
import CopiarEnlace from "@/components/stripe/CopiarEnlace";

export const metadata: Metadata = {
    title: "¡Pago confirmado! Tu Pase de 30 Días está listo",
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
    let session: Stripe.Checkout.Session;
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
    ).toLocaleDateString("es-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    const product =
        typeof session.line_items?.data[0]?.price?.product === "object" &&
        session.line_items?.data[0]?.price?.product !== null
            ? session.line_items?.data[0]?.price?.product
            : null;

    return (
        <div className="bg-white">
            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <div className="max-w-xl">
                    <h1 className="text-base font-medium text-cyan-600">
                        ¡Pago confirmado!
                    </h1>
                    <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                        ¡Tu pase está listo!
                    </p>

                    <dl className="mt-12">
                        <dd className="mt-2">
                            Recibo enviado a{" "}
                            <span className="font-bold">
                                {session.customer_details?.email}
                            </span>
                            . Tu pase de 30 días para{" "}
                            <span className="font-bold">
                                {purchasedState.name}
                            </span>{" "}
                            vence el{" "}
                            <span className="font-bold ">{expiresDate}</span>.
                        </dd>
                    </dl>
                </div>

                <div className="mt-10 border-t border-gray-200">
                    <h2 className="sr-only">Your order</h2>

                    <h3 className="sr-only">Items</h3>
                    <div className="flex space-x-6 border-b border-gray-200 py-10">
                        <img
                            alt="Product Image"
                            src={
                                product && "images" in product
                                    ? product.images[0]
                                    : ""
                            }
                            className="size-20 flex-none rounded-lg bg-gray-100 object-cover sm:size-40"
                        />
                        <div className="flex flex-auto flex-col">
                            <div>
                                <h4 className="font-medium text-gray-900">
                                    {product && "name" in product
                                        ? product.name
                                        : ""}{" "}
                                    · ({purchasedState.name})
                                </h4>
                                <p className="mt-2 text-sm text-gray-600">
                                    {product && "name" in product
                                        ? product.description
                                        : ""}
                                </p>
                            </div>
                            <div className="mt-6 flex flex-1 items-end">
                                <dl className="flex divide-x divide-gray-200 text-sm">
                                    <div className="flex pr-4 sm:pr-6">
                                        <dt className="font-medium text-gray-900">
                                            Cantidad
                                        </dt>
                                        <dd className="ml-2 text-gray-700">
                                            {session.line_items?.data.length}
                                        </dd>
                                    </div>
                                    <div className="flex pl-4 sm:pl-6">
                                        <dt className="font-medium text-gray-900">
                                            Precio
                                        </dt>
                                        <dd className="ml-2 text-gray-700">
                                            $
                                            {session.amount_total
                                                ?.toString()
                                                .slice(
                                                    0,
                                                    session.amount_total.toString()
                                                        .length - 2,
                                                ) +
                                                "." +
                                                session.amount_total
                                                    ?.toString()
                                                    .slice(
                                                        session.amount_total.toString()
                                                            .length - 2,
                                                    )}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </div>
                    <CopiarEnlace estado={purchasedState} url={fullPassUrl} />
                </div>
            </div>
        </div>
    );
}


