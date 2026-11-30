import { Router } from "express";
import { hasOwnerConfiguration } from "../auth/owner.js";
import { authenticateRequest } from "../auth/request-auth.js";
import { hasSupabaseConfig } from "../db/supabase.js";

const router: Router = Router();

router.get("/session", async (req, res) => {
  if (!hasSupabaseConfig()) return res.status(503).json({ error: "Supabase authentication is not configured." });
  if (!hasOwnerConfiguration()) return res.status(503).json({ error: "Owner authentication is not configured." });

  try {
    const auth = await authenticateRequest(req);
    if (!auth) return res.json({ authenticated: false });
    if (!auth.isOwner) return res.status(403).json({ error: "This application is restricted to the approved owner." });
    return res.json({
      authenticated: true,
      user: {
        id: auth.user.id,
        email: auth.user.email,
        name: auth.user.user_metadata?.full_name ?? auth.user.user_metadata?.name ?? null,
        avatarUrl: auth.user.user_metadata?.avatar_url ?? null,
      },
    });
  } catch {
    return res.status(401).json({ error: "Invalid authentication token." });
  }
});

export default router;
