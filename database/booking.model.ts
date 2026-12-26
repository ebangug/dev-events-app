import "server-only";
import { model, models, Schema, type Model, type Types } from "mongoose";
import { Event } from "./event.model";

export interface BookingRecord {
  eventId: Types.ObjectId;
  slug: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<BookingRecord>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: Event.modelName, required: true },
    slug: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
    },
  },
  { timestamps: true },
);

bookingSchema.index({ eventId: 1, email: 1 }, { unique: true });

bookingSchema.pre("save", async function () {
  // Read in the booking's session so the check can see events created in the same transaction.
  const event = await Event.exists({ _id: this.eventId }).session(this.$session());
  if (!event) {
    throw new Error("The event referenced by this booking does not exist.");
  }
});

export const Booking: Model<BookingRecord> = models.Booking ?? model("Booking", bookingSchema);
