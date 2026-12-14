"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Etonia's backend. The publishable key is public by design: every table is
// protected by row-level security, and nothing here can read another account.
const url = "https://ualdmkijvjgdzraontdg.supabase.co";
const publishableKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVhbGRta2lqdmpnZHpyYW9udGRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIyOTQ2MTAsImV4cCI6MjEwNzg3MDYxMH0.QUZ_tfHd6gwSQMsozcCICPPmVmPW-ePwjBhIRsyz1Eg";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  client ??= createClient(url, publishableKey, {
    auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true },
  });
  return client;
}
