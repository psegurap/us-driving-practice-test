import { EstadoType } from "@/types";
import crypto from "crypto";

// Number of seconds in 30 days:
// 30 days * 24 hours * 60 minutes * 60 seconds = 2,592,000 seconds
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

// The data we pack inside our signed pass token.
// Because the token is cryptographically signed, users can read the payload,
// but they cannot alter `state` or `exp` without breaking the signature.
export type PassPayload = {
    sid: string; // Stripe Checkout Session ID (e.g., "cs_test_...") for reference
    state: EstadoType; // US state  (e.g., { name: "New York"; slug: "new-york" } )
    exp: number; // Expiration time as a Unix timestamp in seconds (NOT milliseconds)
};

// Fetches the secret key used to sign tokens with HMAC-SHA256.
// Keeping this on the server prevents anyone from forging valid pass links.
function getSecret(): string {
    const secret = process.env.PASS_SIGNING_SECRET;
    if (!secret) {
        throw new Error("Missing PASS_SIGNING_SECRET environment variable");
    }
    return secret;
}

// Builds a token string formatted as: "<base64urlPayload>.<base64urlSignature>"
// We pass `createdUnix` (from Stripe's `session.created`) instead of `Date.now()`
// so if a user refreshes `/success` a week later, the 30-day clock does not reset.
export function createPassToken(
    sessionId: string,
    state: EstadoType,
    createdUnix: number,
): string {
    const payload: PassPayload = {
        sid: sessionId,
        state: state,
        exp: createdUnix + THIRTY_DAYS_SECONDS,
    };

    // Convert the JS object -> JSON string -> URL-safe base64 string (no +, /, or =)
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
        "base64url",
    );

    // Create an HMAC-SHA256 hash of `encodedPayload` using our server secret.
    // Anyone without `PASS_SIGNING_SECRET` cannot produce this exact signature.
    const signature = crypto
        .createHmac("sha256", getSecret())
        .update(encodedPayload)
        .digest("base64url");

    // Join payload and signature with a period so we can split them on verification
    return `${encodedPayload}.${signature}`;
}

// Checks whether a token is properly formatted, untampered, and not expired.
// Returns the decoded `PassPayload` if valid, or `null` if anything is off.
export function verifyPassToken(token: string): PassPayload | null {
    // Split into payload part and signature part
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [encodedPayload, providedSig] = parts;

    // Recompute the expected signature from the payload using our secret key
    const expectedSig = crypto
        .createHmac("sha256", getSecret())
        .update(encodedPayload)
        .digest("base64url");

    // Convert both strings to Buffers so we can compare them safely
    const providedBuf = Buffer.from(providedSig);
    const expectedBuf = Buffer.from(expectedSig);

    // First ensure both buffers have the same byte length (required by timingSafeEqual),
    // then run a constant-time comparison to guard against timing attacks.
    if (
        providedBuf.length !== expectedBuf.length ||
        !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
        return null;
    }

    try {
        // Decode the base64url payload back into a JSON string and parse into an object
        const payload = JSON.parse(
            Buffer.from(encodedPayload, "base64url").toString("utf8"),
        ) as PassPayload;

        // Get current time in Unix epoch seconds
        const now = Math.floor(Date.now() / 1000);

        // Reject if expiration is missing, already in the past, or state is missing
        if (!payload.exp || payload.exp <= now || !payload.state) {
            return null;
        }

        return payload;
    } catch {
        // If base64 decoding or JSON.parse fails, treat the token as invalid
        return null;
    }
}
