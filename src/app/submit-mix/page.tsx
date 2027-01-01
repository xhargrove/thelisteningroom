import type { Metadata } from "next";
import { SubmitMixForm } from "@/components/submit-mix/submit-mix-form";
import { SubmitMixSidebar } from "@/components/submit-mix/submit-mix-sidebar";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Submit mix",
};

export default function SubmitMixPage() {
  if (!hasSupabasePublicConfig()) {
    return (
      <div className="min-h-[60vh] pt-12 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
            <SubmitMixSidebar />
            <div className="panel p-8 lg:p-10">
              <h2 className="text-xl font-semibold text-white">Configuration required</h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Add{" "}
                <code className="rounded-lg bg-white/10 px-1.5 py-0.5 text-zinc-200">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                and{" "}
                <code className="rounded-lg bg-white/10 px-1.5 py-0.5 text-zinc-200">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>{" "}
                to your environment so submissions can be saved.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] pt-12 sm:pt-16 lg:pt-20">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <SubmitMixSidebar />
          <div className="panel p-8 lg:p-10">
            <SubmitMixForm />
          </div>
        </div>
      </div>
    </div>
  );
}
