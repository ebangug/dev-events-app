import "server-only";

import { Event } from "@/database/event.model";
import { connectDB } from "@/lib/mongodb";
import { cacheLife, cacheTag, io } from "next/cache";

export async function listEvents() {
    'use cache';
    cacheLife('hours')

    await io();
    await connectDB();
    const events = await Event.find().sort({ createdAt: -1 }).lean();
    return events.map((event) => ({ ...event, _id: event._id.toHexString() }));
}

export async function findEventBySlug(slug: string) {
    let decodedSlug: string;
    try {
        decodedSlug = decodeURIComponent(slug).trim().toLowerCase();
    } catch {
        return null;
    }

    if (!decodedSlug) return null;

    await io();
    await connectDB();
    return Event.findOne({ slug: decodedSlug }).lean();
}
