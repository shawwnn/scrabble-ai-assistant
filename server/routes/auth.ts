import { Router } from "express";
import { hasOwnerConfiguration } from "../auth/owner.js";
import { authenticateRequest } from "../auth/request-auth.js";
import { hasSupabaseConfig } from "../db/supabase.js";
import { upsertOwnerProfile } from "../auth/profile.js";

const router: Router = Router();

router.get("/session", async (req, res) => {
  if (!hasSupabaseConfig()) return res.status(503).json({ error: "Supabase authentication is not configured." });
  if (!hasOwnerConfiguration()) return res.status(503).json({ error: "Owner authentication is not configured." });

  try {
    const auth = await authenticateRequest(req);
    if (!auth) return res.json({ authenticated: false });
    if (!auth.isOwner) return res.status(403).json({ error: "This application is restricted to the approved owner." });
    let profile;
    try {
      profile = await upsertOwnerProfile(auth.user);
    } catch (error) {
      console.error("Unable to persist owner profile", error);
      return res.status(500).json({ error: "Unable to initialize the owner profile." });
    }
    return res.json({
      authenticated: true,
      user: profile,
    });
  } catch {
    return res.status(401).json({ error: "Invalid authentication token." });
  }
});

export default router;
