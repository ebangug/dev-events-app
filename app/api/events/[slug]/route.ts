import { findEventBySlug } from "@/lib/events";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    try {
        const { slug } = await params;

        if (!slug || typeof slug !== 'string' || slug.trim() === '') {
            return NextResponse.json({ message: "Invalid event slug" }, { status: 400 });
        }

        const sanitizedSlug = slug.trim().toLowerCase();
        const event = await findEventBySlug(sanitizedSlug);

        if (!event) {
            return NextResponse.json(
                { message: `Event with slug ${sanitizedSlug} not found` },
                { status: 404 }
            );
        }

        return NextResponse.json({ message: "Event fetched successfully", event });
    } catch (error) {
        if (
            error instanceof mongoose.mongo.MongoNetworkError ||
            error instanceof mongoose.mongo.MongoServerSelectionError ||
            error instanceof mongoose.Error.MongooseServerSelectionError
        ) {
            console.error("Event database connection lost during lookup", error);
            return NextResponse.json({ message: "Event database unavailable" }, { status: 503 });
        }

        console.error("Event fetching failed", error);
        return NextResponse.json({ message: "Event fetching failed" }, { status: 500 });
    }
}
