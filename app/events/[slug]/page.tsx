import BookEvent from "@/components/BookEvent";
import EventCard from "@/components/EventCard";
import type { EventRecord } from "@/database/event.model";
import { getSimilarEventsByslug } from "@/lib/actions/event.actions";
import { BASE_URL } from "@/lib/utils";
import { cacheLife } from "next/cache";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const EventDetailItem = ({ icon, alt, label }: { icon: string; alt: string; label: string; }) => (
    <div className="flex-row-gap-2">
        <Image src={icon} alt={alt} height={17} width={17} />
        <p>{label}</p>
    </div>
);

const EventAgenda = ({ agendaItems }: { agendaItems: string[] }) => (
    <div className="agenda">
        <h2>Agenda</h2>
        <ul>
            {agendaItems.map(agenda => (
                <li key={agenda}>{agenda}</li>
            ))}
        </ul>
    </div>
);

const EventTags = ({ tags }: { tags: string[] }) => (
    <div className="flex flex-row gap-1.5 flex-wrap">
        {tags.map(tag => (
            <div key={tag} className="pill">{tag}</div>
        ))}
    </div>
);

async function EventDetails({ params }: Pick<PageProps<"/events/[slug]">, "params">) {
    'use cache'
    cacheLife('hours')

    const { slug } = await params;
    const response = await fetch(`${BASE_URL}/api/events/${slug}`);
    const { event } = (await response.json()) as { event: EventRecord };

    if (!event) notFound();
    if (!response.ok) throw new Error(`Coult not fetch event with slug ${slug}`);

    const bookings = 10;

    const similarEvents = await getSimilarEventsByslug(slug);

    return (
        <section id="event">
            <div className="header">
                <h1>{event.title}</h1>
                <p>{event.description}</p>
            </div>

            <div className="details">
                {/* Left Side - Event Content */}
                <div className="content">
                    <Image src={event.image} alt="Event Banner" width={800} height={800} className="banner" />

                    <section className="flex-col gap-2">
                        <h2>Overview</h2>
                        <p>{event.overview}</p>
                    </section>

                    <section className="flex-col-gap-2">
                        <h2>Event Details</h2>
                        <EventDetailItem icon="/icons/calendar.svg" alt="calendar" label={event.date} />
                        <EventDetailItem icon="/icons/clock.svg" alt="clock" label={event.time} />
                        <EventDetailItem icon="/icons/pin.svg" alt="location" label={event.location} />
                        <EventDetailItem icon="/icons/mode.svg" alt="mode" label={event.mode} />
                        <EventDetailItem icon="/icons/audience.svg" alt="audience" label={event.audience} />
                    </section>

                    <EventAgenda agendaItems={event.agenda} />

                    <section className="flex flex-col gap-2">
                        <h2>About the Organizer</h2>
                        <p>{event.organizer}</p>
                    </section>

                    <EventTags tags={event.tags} />
                </div>

                {/* Right Side - Booking Form */}
                <aside className="booking">
                    <div className="signup-card">
                        <h2>Book Your Spot</h2>
                        {bookings > 0 ? (
                            <p className="text-sm">Join {bookings} people who have already booked their spot!</p>
                        ) : (
                            <p className="text-sm">Be the first to book your spot!</p>
                        )}

                        <BookEvent eventId={event._id} slug={event.slug} />
                    </div>
                </aside>
            </div>

            <div className="flex w-full flex-col gap-4 pt-20">
                <h2>Similar Events</h2>
                {similarEvents.length > 0 ? similarEvents.map((similarEvent) => (
                    <EventCard key={similarEvent.slug} {...similarEvent} _id={similarEvent._id.toString()} />
                )) : 'No similar event to be displayed'}
            </div>
        </section>
    )
}

export default function EventDetailsPage({ params }: PageProps<"/events/[slug]">) {
    return (
        <Suspense fallback={<p>Loading event details…</p>}>
            <EventDetails params={params} />
        </Suspense>
    );
}
