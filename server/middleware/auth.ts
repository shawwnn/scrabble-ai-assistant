import type { RequestHandler } from "express";
import { hasOwnerConfiguration } from "../auth/owner.js";
import { authenticateRequest } from "../auth/request-auth.js";

export const optionalAuth: RequestHandler = async (req, res, next) => {
  try {
    res.locals.auth = await authenticateRequest(req);
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid authentication token." });
  }
};

export const requireOwner: RequestHandler = async (req, res, next) => {
  if (!hasOwnerConfiguration()) return res.status(503).json({ error: "Owner authentication is not configured." });
  try {
    const auth = await authenticateRequest(req);
    if (!auth) return res.status(401).json({ error: "Authentication is required." });
    if (!auth.isOwner) return res.status(403).json({ error: "This application is restricted to the approved owner." });
    res.locals.auth = auth;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid authentication token." });
  }
};
