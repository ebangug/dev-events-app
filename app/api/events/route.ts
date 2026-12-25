import { Event, EventValidationError } from "@/database/event.model";
import { listEvents } from "@/lib/events";
import { connectDB } from "@/lib/mongodb";
import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import mongoose from "mongoose";
import { createHash, timingSafeEqual } from "node:crypto";

export async function POST(req: NextRequest) {
    const writeToken = process.env.EVENTS_WRITE_TOKEN?.trim();
    if (!writeToken) {
        return NextResponse.json({ message: 'Event publishing is unavailable' }, { status: 503 });
    }

    const authorization = req.headers.get('authorization');
    const token = /^Bearer +([^\s,]+)$/i.exec(authorization ?? '')?.[1];
    if (!token || !timingSafeEqual(
        createHash('sha256').update(token).digest(),
        createHash('sha256').update(writeToken).digest(),
    )) {
        return NextResponse.json({ message: 'Unauthorized' }, {
            status: 401,
            headers: { 'WWW-Authenticate': 'Bearer' },
        });
    }

    try {
        let event;
        await connectDB();
        const formData = await req.formData();
        try {
            event = Object.fromEntries(formData.entries());
        } catch {
            return NextResponse.json({ message: 'Invalid JSON data format' }, { status: 400 });
        }

        const file = formData.get('image') as File;
        if (!file) {
            return NextResponse.json({ message: 'Image file is required' }, { status: 400 })
        }

        const agenda = JSON.parse(formData.get('agenda') as string);
        const tags = JSON.parse(formData.get('tags') as string);
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const uploadResult = await new Promise<UploadApiResponse>((resolve, reject) => {
            cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'events' }, (error, results) => {
                if (error || !results) {
                    reject(error ?? new Error('Image upload returned no result'));
                    return;
                }
                resolve(results);
            }).end(buffer)
        })

        event.image = uploadResult.secure_url;
        const createdEvent = await Event.create({ ...event, tags, agenda }).catch(async (creationError: unknown) => {
            // A failed acknowledgement can arrive after MongoDB has saved the event.
            const rejectedWrite = creationError instanceof EventValidationError ||
                creationError instanceof mongoose.Error.ValidationError ||
                (creationError instanceof mongoose.mongo.MongoServerError &&
                    !(creationError instanceof mongoose.mongo.MongoWriteConcernError) &&
                    creationError.code === 11000);
            if (!rejectedWrite) {
                throw creationError;
            }

            try {
                const { result } = await cloudinary.uploader.destroy(uploadResult.public_id, {
                    resource_type: 'image',
                    invalidate: true,
                });
                if (result !== 'ok' && result !== 'not found') {
                    console.error('Event image cleanup failed', result);
                }
            } catch (cleanupError) {
                console.error('Event image cleanup failed', cleanupError);
            }
            throw creationError;
        });
        return NextResponse.json({ message: 'Event created successfully', event: createdEvent }, { status: 201 });
    } catch (e) {
        console.log(e);
        return NextResponse.json({ message: 'Event creation failed', error: e instanceof Error ? e.message : 'Unknown' }, { status: 400 });
    }
}

export async function GET() {
    try {
        const events = await listEvents();
        return NextResponse.json({ message: 'Events fetched successfully', events }, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: 'Events fetching failed', error }, { status: 500 })
    }
}
