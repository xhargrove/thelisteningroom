import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EventCard } from "@/components/events/event-card";
import { EventsEmpty } from "@/components/events/events-empty";
import { PastEventCard } from "@/components/events/past-event-card";
import { PageHeader } from "@/components/ui/page-header";
import { uniquePublicEvents } from "@/lib/events/public-events";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Events",
};

export const dynamic = "force-dynamic";

function EventsPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[60vh] pt-12 sm:pt-14 lg:pt-16">
      <div className="page-wrap">
        <PageHeader
          kicker="Events"
          title="Don't miss out"
          description="Join us for unforgettable nights of music and community at The Listening Xperience."
        />
        {children}
      </div>
    </div>
  );
}

export default async function EventsPage() {
  if (!hasSupabasePublicConfig()) {
    return (
      <EventsPageShell>
        <p className="mx-auto max-w-xl text-center text-zinc-300">
          Add Supabase environment variables to load events from the database.
        </p>
      </EventsPageShell>
    );
  }

  const supabase = await createSupabaseServerClient();
  const nowIso = new Date().toISOString();

  const [upcomingRes, pastRes] = await Promise.all([
    supabase
      .from("events")
      .select(
        "id, title, event_date, location, description, rsvp_link, flyer_image_url, sort_order, created_at",
      )
      .gte("event_date", nowIso)
      .order("sort_order", { ascending: true })
      .order("event_date", { ascending: true })
      .limit(20),
    supabase
      .from("events")
      .select(
        "id, title, event_date, location, description, rsvp_link, flyer_image_url, sort_order, created_at",
      )
      .lt("event_date", nowIso)
      .order("event_date", { ascending: false })
      .limit(50),
  ]);

  if (upcomingRes.error || pastRes.error) {
    const err = upcomingRes.error ?? pastRes.error;
    return (
      <EventsPageShell>
        <p className="mx-auto max-w-xl rounded-lg border border-red-500/30 bg-red-950/30 px-4 py-3 text-center text-sm text-red-200">
          {err?.message ?? "Could not load events. Try again later."}
        </p>
      </EventsPageShell>
    );
  }

  const upcoming = uniquePublicEvents(upcomingRes.data ?? []);
  const past = uniquePublicEvents(pastRes.data ?? []).slice(0, 9);

  return (
    <EventsPageShell>
      <section className="mb-16 space-y-8 sm:mb-20">
        <h2 className="section-title">Upcoming events</h2>
        {upcoming.length === 0 ? (
          <EventsEmpty />
        ) : (
          <div className="grid gap-8">
            {upcoming.map((event, index) => (
              <EventCard key={event.id} event={event} featured={index === 0} />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 ? (
        <section className="space-y-8">
          <h2 className="section-title">Past events</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((event) => (
              <li key={event.id}>
                <PastEventCard event={event} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </EventsPageShell>
  );
}
