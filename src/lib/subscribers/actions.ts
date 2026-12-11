"use server";

import { createServiceClient } from "@/lib/supabase/admin";
import { handleSubscription, type SubscribeState } from "./subscribe";

export async function subscribeAction(_previous: SubscribeState, formData: FormData): Promise<SubscribeState> {
  return handleSubscription(
    {
      email: String(formData.get("email") ?? ""),
      website: String(formData.get("website") ?? ""),
    },
    async (email) => {
      const { error } = await createServiceClient().from("subscribers").insert({ email });
      return { error };
    },
  );
}
