import { Schema, model, models } from "mongoose";

export interface EnquiryRecord {
  type: string;
  subject: string;
  sourcePage?: string;
  fields: Map<string, string>;
  status: "new" | "contacted" | "closed";
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<EnquiryRecord>(
  {
    type: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    sourcePage: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    fields: {
      type: Map,
      of: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

enquirySchema.index({ createdAt: -1 });

export const Enquiry = models.Enquiry ?? model<EnquiryRecord>("Enquiry", enquirySchema);
