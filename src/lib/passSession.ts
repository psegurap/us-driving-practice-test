import { cookies } from "next/headers";
import { verifyPassToken } from "./passToken";
import { EstadoType } from "@/types";

// Structured result returned to Server Components (such as a state quiz page)
// so UI code knows whether to unlock paid features or show a lock/upgrade state.
export type StatePassStatus = {
    hasAccessForCurrentState: boolean; // True only when pass is valid AND state matches
    purchasedState: EstadoType | null; // State stored on the valid pass (e.g., "california")
    expiresAtUnix: number | null; // When the pass expires (Unix seconds)
    isExpiredOrInvalid: boolean; // True if a cookie existed, but failed verification
};

// Reads the `dmv_pass` cookie on the server and checks if it grants access
// to `currentState` (for example, when rendering `/california` or `/arizona`).
export async function getStatePassStatus(currentState: {
    name: string;
    slug: string;
}): Promise<StatePassStatus> {
    // In Next.js App Router, `cookies()` is async and reads incoming request cookies
    const cookieStore = await cookies();
    const rawToken = cookieStore.get("dmv_pass")?.value;

    // Visitor has no pass cookie at all (normal free-tier visitor)
    if (!rawToken) {
        return {
            hasAccessForCurrentState: false,
            purchasedState: null,
            expiresAtUnix: null,
            isExpiredOrInvalid: false,
        };
    }

    // Verify token signature and expiration timestamp
    const payload = verifyPassToken(rawToken);
    if (!payload) {
        return {
            hasAccessForCurrentState: false,
            purchasedState: null,
            expiresAtUnix: null,
            isExpiredOrInvalid: true,
        };
    }

    return {
        // State-locked check: a california pass unlocks california, not texas or arizona
        hasAccessForCurrentState: currentState.slug === payload.state.slug,
        purchasedState: payload.state,
        expiresAtUnix: payload.exp,
        isExpiredOrInvalid: false,
    };
}
