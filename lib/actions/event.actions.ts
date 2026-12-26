'use server'

import { Event } from "@/database/event.model";
import { findEventBySlug } from "@/lib/events";
import { connectDB } from "../mongodb";
import { Booking } from "@/database/booking.model";

export async function getEventBySlug(slug: string) {
    if (typeof slug !== "string") return null;

    const event = await findEventBySlug(slug);
    if (!event) return null;

    return { ...event, _id: event._id.toString() };
}

export const getSimilarEventsByslug = async (slug: string) => {
    try {
        await connectDB();

        const event = await Event.findOne({ slug });
        return await Event.find({ _id: { $ne: event?._id }, tags: { $in: event?.tags } }).lean();
    } catch {
        return [];
    }
}

export async function createBooking({ eventId, slug, email }: { eventId: string; slug: string; email: string; }) {
    try {
        await connectDB();
        await Booking.create({ eventId, slug, email });
        return { success: true };
    } catch (error) {
        console.log('Create booking failed', error);
        return { success: false, error: "Could not create booking." };
    }
}
