import { handleSchedule } from "@vercel/schedules";
import { supabase } from "@/lib/supabase";

// Free Supabase projects pause after 7 days with no activity.
// A private Vercel schedule (see vercel.json) calls this once a day and reads one row,
// which counts as activity. It has no public URL: only Vercel's scheduler can run it.

export const POST = handleSchedule(async (metadata) => {
  const { error } = await supabase.from("rooms").select("id").limit(1);
  if (error) throw new Error(`Supabase keep-alive failed: ${error.message}`);
  console.log(`keep-alive ok · run ${metadata.executionId} · ${metadata.scheduledAt.toISOString()}`);
});
