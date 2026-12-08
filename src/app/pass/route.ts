import { NextRequest, NextResponse } from "next/server";
import { verifyPassToken } from "@/lib/passToken";

// Route Handler for `GET /pass?t=<signedToken>`.
// Why a Route Handler instead of `/success/page.tsx`? Because Route Handlers can
// attach `Set-Cookie` headers to a `NextResponse.redirect(...)` cleanly.
export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get("t");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // No `?t=` query parameter provided
    if (!token) {
        return NextResponse.redirect(new URL("/?pass=missing", appUrl));
    }

    // Verify token signature, structure, state, and expiration
    const payload = verifyPassToken(token);
    if (!payload) {
        return NextResponse.redirect(new URL("/?pass=expired", appUrl));
    }

    // Compute remaining seconds until the pass expires so the browser cookie
    // automatically expires right when the 30-day pass expires.
    const now = Math.floor(Date.now() / 1000);
    const remainingSeconds = Math.max(0, payload.exp - now);

    // Redirect the buyer directly to their purchased state's route (e.g., `/california?pass=active`)
    const targetPath = `/estado/${payload.state.slug}/prueba/?pass=active`;
    const response = NextResponse.redirect(new URL(targetPath, appUrl));

    // Set the `dmv_pass` cookie:
    // - `httpOnly: true` blocks browser JS (`document.cookie`) from reading or modifying it
    // - `secure: true` in production ensures it is only sent over HTTPS
    // - `sameSite: "lax"` allows normal link navigation while protecting against CSRF
    // - `path: "/"` makes the cookie readable across your Next.js routes
    // - `maxAge` sets cookie lifetime in seconds
    response.cookies.set("dmv_pass", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: remainingSeconds,
    });

    return response;
}
