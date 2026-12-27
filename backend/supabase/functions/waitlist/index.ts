// Supabase Edge Function entrypoint: Open Movies waitlist.
// All logic lives in core.js so the same code is covered by the Node tests.
import { handleRequest } from "./core.js";

Deno.serve((req: Request) => handleRequest(req, Deno.env.toObject()));
