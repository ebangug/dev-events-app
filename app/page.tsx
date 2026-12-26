import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn"
import { listEvents } from "@/lib/events";
import { Suspense } from "react";

async function Events() {
  const events = await listEvents();

  return (
    <div className="mt-20 space-y-7">
      <h3>Featured Events</h3>

      <ul className="events">
        {events.map(({ slug, title, image, location, date, time }) => (
          <li key={slug} className="list-none">
            <EventCard slug={slug} title={title} image={image} location={location} date={date} time={time} />
          </li>
        ))}
      </ul>
    </div>
  );
}

const Page = async () => {
  return (
    <section>
      <h1 className="text-center">
        The Hub for Every Day <br />
        Event You Can&apos;t Miss
      </h1>
      <p className="text-center mt-5">
        Hackathons, Meetups, and Conferences, All in One Place
      </p>

      <ExploreBtn />

      <Suspense fallback="Fetching events...">
        <Events />
      </Suspense>
    </section>
  )
}

export default Page
