// /js/supabase.js
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = "https://ftohghotvfgkoeclmwfv.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0b2hnaG90dmZna29lY2xtd2Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE3NzEwNDAsImV4cCI6MjA3NzM0NzA0MH0.UY_RP8g55jzb_9FCCqCO6FtwHWqG4LNGvWRTaA5nqhk";
const response = await fetch("/api/rest/v1/profiles");

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Hilfsfunktion: aktueller Nutzer
export async function currentUser() {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}
