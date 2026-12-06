import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { EstadoType } from "@/types";

// Allowlist of states (plus DC).
// Prevents attackers or bugs from sending arbitrary strings into Stripe metadata
// or building unexpected redirect URLs.
const VALID_STATES = new Set([
    "alabama",
    "alaska",
    "arizona",
    "arkansas",
    "california",
    "colorado",
    "connecticut",
    "delaware",
    "district-of-columbia",
    "florida",
    "georgia",
    "hawaii",
    "idaho",
    "illinois",
    "indiana",
    "iowa",
    "kansas",
    "kentucky",
    "louisiana",
    "maine",
    "maryland",
    "massachusetts",
    "michigan",
    "minnesota",
    "mississippi",
    "missouri",
    "montana",
    "nebraska",
    "nevada",
    "new-hampshire",
    "new-jersey",
    "new-mexico",
    "new-york",
    "north-carolina",
    "north-dakota",
    "ohio",
    "oklahoma",
    "oregon",
    "pennsylvania",
    "rhode-island",
    "south-carolina",
    "south-dakota",
    "tennessee",
    "texas",
    "utah",
    "virginia",
    "washington",
    "west-virginia",
    "wisconsin",
    "wyoming",
]);

// Launch gate: only states whose paid features are ready are allowed to start checkout.
// You can add more states here one by one as you finish their paid explanations/drills.
export const PAID_ENABLED_STATES = new Set(["arizona", "california"]);

// Handles POST requests to `/api/checkout` from `PassCheckoutModal`.
// Creates a Stripe Checkout Session on the server and returns `session.url`.
export async function POST(req: NextRequest) {
    try {
        // Parse JSON payload safely; if someone sends invalid JSON, fall back to `{}`
        const body: { state: EstadoType } = await req.json().catch(() => ({}));

        // Clean the requested state
        const stateInfo =
            typeof body.state.slug === "string" ? body.state : null;

        // Reject if the state code is not a real US state/DC
        if (!stateInfo || !VALID_STATES.has(stateInfo.slug)) {
            return NextResponse.json(
                {
                    error: "Error 111: No se pudo iniciar el pago. Inténtalo de nuevo.",
                },
                { status: 400 },
            );
        }

        // Reject if paid checkout has not been enabled for this state yet
        if (!PAID_ENABLED_STATES.has(stateInfo.slug)) {
            return NextResponse.json(
                {
                    error: "El pase de pago aún no está disponible para este estado.",
                },
                { status: 400 },
            );
        }

        // Price ID comes from server environment variables so clients cannot tamper with price
        const priceId = process.env.STRIPE_PRICE_ID;
        if (!priceId) {
            throw new Error(
                "Error 112: No se pudo iniciar el pago. Inténtalo de nuevo.",
            );
        }

        const baseUrl =
            process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

        // Create a one-time payment session (`mode: "payment"`, NOT `"subscription"`).
        // `{CHECKOUT_SESSION_ID}` is a Stripe template placeholder that Stripe replaces
        // with the real session ID (like `cs_test_...`) when redirecting back to `/success`.
        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            locale: "es", // Forces Stripe's hosted Checkout labels, buttons, and errors into Spanish
            // Attach `state` to the Stripe session on Stripe's servers so `/success`
            // can read it back reliably after payment completes.
            metadata: {
                state: JSON.stringify(stateInfo),
            },
            custom_text: {
                submit: {
                    message: `Acceso inmediato para ${stateInfo.name} por 30 días. Pago único, sin cobros recurrentes.`,
                },
            },
            success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/estado/${stateInfo.slug}?checkout=cancelled`,
        });

        if (!session.url) {
            return NextResponse.json(
                {
                    error: "Error 113: No se pudo iniciar el pago. Inténtalo de nuevo.",
                },
                { status: 500 },
            );
        }

        // Return the Stripe-hosted checkout URL to the client component
        return NextResponse.json({ url: session.url }, { status: 200 });
    } catch (err) {
        console.error("POST /api/checkout error:", err);
        return NextResponse.json(
            { error: "Could not create checkout session." },
            { status: 500 },
        );
    }
}
