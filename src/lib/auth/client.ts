"use client";

import { createAuthClient } from "better-auth/react";

/** Browser auth client (same-origin; talks to /api/auth). */
export const authClient = createAuthClient();
