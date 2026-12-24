import "server-only";

import { Event } from "@/database/event.model";
import { connectDB } from "@/lib/mongodb";
import { io } from "next/cache";

export async function listEvents() {
    await io();
    await connectDB();
    return Event.find().sort({ createdAt: -1 }).lean();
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
