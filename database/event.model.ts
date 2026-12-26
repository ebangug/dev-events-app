import "server-only";
import { model, models, Schema, type Model } from "mongoose";

export class EventValidationError extends Error { }

export interface EventRecord {
  _id: string;
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const requiredText = { type: String, required: true, trim: true } as const;

// Mongoose arrays default to empty, so reject both missing and empty lists.
const requiredTextList = {
  type: [requiredText],
  required: true,
  default: undefined,
  validate: {
    validator: (items: string[]) => items.length > 0,
    message: "{PATH} must contain at least one entry.",
  },
};

const eventSchema = new Schema<EventRecord>(
  {
    title: requiredText,
    slug: { type: String, unique: true },
    description: requiredText,
    overview: requiredText,
    image: requiredText,
    venue: requiredText,
    location: requiredText,
    date: requiredText,
    time: requiredText,
    mode: requiredText,
    audience: requiredText,
    agenda: requiredTextList,
    organizer: requiredText,
    tags: requiredTextList,
  },
  { timestamps: true },
);

function normalizeDate(value: string): string {
  const parts = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (!parts) {
    throw new EventValidationError("Event date must use YYYY-MM-DD.");
  }

  const [, year, month, day] = parts;
  const isoDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const date = new Date(`${isoDate}T00:00:00.000Z`);

  // Round-trip in UTC to reject impossible dates without shifting the calendar day.
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) {
    throw new EventValidationError("Event date must be a valid calendar date.");
  }

  return isoDate;
}

function normalizeTime(value: string): string {
  const times = value.split(/[-–]/).map((part) => part.trim());
  if (times.length > 2) {
    throw new EventValidationError("Event time must contain at most two clock times.");
  }

  return times.map(formatClockTime).join(" - ");
}

function formatClockTime(value: string): string {
  const match = /^(\d{1,2}):([0-5]\d)(?:\s*(AM|PM))?$/i.exec(value);
  if (!match) {
    throw new EventValidationError("Event time must use HH:mm or a range such as 09:00 - 17:00.");
  }

  const [, hours, minutes, period] = match;
  const hour = Number(hours);

  if (period ? hour < 1 || hour > 12 : hour > 23) {
    throw new EventValidationError("Event time contains an invalid hour.");
  }

  const hour24 = period ? (hour % 12) + (period.toUpperCase() === "PM" ? 12 : 0) : hour;
  return `${String(hour24).padStart(2, "0")}:${minutes}`;
}

eventSchema.pre("save", function () {
  // Derive the slug from the title and keep it stable on other edits.
  if (this.isNew || this.isModified("title")) {
    this.slug = this.title
      .normalize("NFKD")
      .replace(/\p{Mark}/gu, "")
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
      .replace(/^-|-$/g, "");

    if (!this.slug) {
      throw new EventValidationError("Event title must contain a letter or number to generate a slug.");
    }
  } else if (this.isModified("slug")) {
    throw new EventValidationError("Change the event title to update its slug.");
  }

  this.date = normalizeDate(this.date);
  this.time = normalizeTime(this.time);
});

export const Event: Model<EventRecord> = models.Event ?? model("Event", eventSchema);
