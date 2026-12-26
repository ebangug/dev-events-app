'use client'

import { createBooking } from "@/lib/actions/event.actions";
import posthog from "posthog-js";
import { useState } from "react"

const BookEvent = ({ eventId, slug }: { eventId: string; slug: string; }) => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [bookingError, setBookingError] = useState('');

    const handleSubmit = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setBookingError('');

        const result = await createBooking({ eventId, slug, email });

        if (!result.success) {
            posthog.captureException(result.error);
            setBookingError(result.error ?? 'Could not create booking.');
            return;
        } else {
            setSubmitted(true);
        }

        setSubmitted(true);
        posthog.capture('event_booked', { eventId, slug, email });
    }

    return (
        <div id="book-event">
            {submitted ? <p className="text-sm">Thank you for signing up!</p> : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Enter your email"
                        />
                    </div>
                    {bookingError && <p role="alert" className="text-sm text-red-400">{bookingError}</p>}
                    <button type="submit" className="button-submit">Submit</button>
                </form>
            )}
        </div>
    )
}

export default BookEvent
