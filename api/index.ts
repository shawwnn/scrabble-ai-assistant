import express from "express";
import { createServer } from "../server/index.js";

const app = express();
const api = createServer();

app.use((req, _res, next) => {
  const requestUrl = new URL(req.originalUrl, "http://vercel.local");
  const route = requestUrl.searchParams.get("path");
  if (route) {
    requestUrl.searchParams.delete("path");
    const query = requestUrl.searchParams.toString();
    req.url = `/api/${route}${query ? `?${query}` : ""}`;
  }
  next();
});

app.use(api);

export default app;
