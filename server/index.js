import "dotenv/config";
import express from "express";
import { createClient } from "@supabase/supabase-js";

const app = express();
const port = Number(process.env.PORT || 3001);
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);
const allowedOrigins = new Set((process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean));

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", mode: hasSupabase ? "supabase" : "demo" });
});

app.use("/api", async (req, res, next) => {
  if (!hasSupabase) return res.status(503).json({ error: "Supabase is not configured. This API route requires a Supabase project." });
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return res.status(401).json({ error: "A valid sign-in session is required." });
  const authClient = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: "Your session is invalid or has expired." });
  req.careUser = data.user;
  req.userClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  next();
});

function haversineKm(aLat, aLon, bLat, bLon) {
  const radians = (value) => value * Math.PI / 180;
  const dLat = radians(bLat - aLat);
  const dLon = radians(bLon - aLon);
  const x = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(aLat)) * Math.cos(radians(bLat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

app.get("/api/nearby", async (req, res) => {
  const { data: volunteer, error: profileError } = await req.userClient
    .from("users").select("id, role, verified, availability, latitude, longitude").eq("id", req.careUser.id).single();
  if (profileError) return res.status(400).json({ error: "Could not load your volunteer profile." });
  if (volunteer.role !== "volunteer" || !volunteer.verified) return res.status(403).json({ error: "Only verified volunteers can view nearby requests." });
  if (!volunteer.availability) return res.status(403).json({ error: "Turn on availability to view nearby requests." });
  if (volunteer.latitude == null || volunteer.longitude == null) return res.status(400).json({ error: "Share your location first to find nearby requests." });

  const { data: requests, error } = await req.userClient.from("assistance_requests")
    .select("id, request_type, description, address, latitude, longitude, priority, status, created_at, requester_id, rejected_volunteer_ids")
    .eq("status", "Pending");
  if (error) return res.status(400).json({ error: "Could not load nearby requests. Check the Supabase schema and access policies." });
  const nearby = (requests || [])
    .filter((request) => request.latitude != null && request.longitude != null)
    .map((request) => ({ ...request, distance_km: haversineKm(volunteer.latitude, volunteer.longitude, request.latitude, request.longitude) }))
    .filter((request) => request.distance_km <= 25 && !(request.rejected_volunteer_ids || []).includes(volunteer.id))
    .sort((a, b) => a.distance_km - b.distance_km);
  res.json({ requests: nearby });
});

app.use((error, _req, res, _next) => {
  console.error("CareConnect API error:", error.message);
  res.status(500).json({ error: "The server could not complete this request." });
});

app.listen(port, () => {
  console.log(`CareConnect API listening on http://localhost:${port} (${hasSupabase ? "Supabase enabled" : "demo mode"})`);
});
