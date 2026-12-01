import { Schema, model, models, type Model } from "mongoose";

export const OFFER_SERVICES = ["flights", "hotels", "buses", "cabs", "cruises", "holidays"] as const;
export type OfferService = (typeof OFFER_SERVICES)[number];
export type OfferPriceUnit =
  | "per_person"
  | "per_night"
  | "per_seat"
  | "per_trip"
  | "per_vehicle"
  | "per_package";

export interface TravelOfferRecord {
  service: OfferService;
  slug: string;
  name: string;
  summary: string;
  price: number;
  currency: string;
  priceUnit: OfferPriceUnit;
  imageUrl?: string;
  attributes: Record<string, unknown>;
  active: boolean;
  createdBy: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const travelOfferSchema = new Schema<TravelOfferRecord>(
  {
    service: { type: String, enum: OFFER_SERVICES, required: true, index: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    summary: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, match: /^[A-Z]{3}$/ },
    priceUnit: {
      type: String,
      enum: ["per_person", "per_night", "per_seat", "per_trip", "per_vehicle", "per_package"],
      required: true,
    },
    imageUrl: { type: String, trim: true, maxlength: 2000 },
    attributes: { type: Schema.Types.Mixed, required: true },
    active: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, versionKey: false },
);

travelOfferSchema.index({ service: 1, slug: 1 }, { unique: true });
travelOfferSchema.index({ service: 1, active: 1, price: 1 });

const collectionNames: Record<OfferService, string> = {
  flights: "flight_offers",
  hotels: "hotel_offers",
  buses: "bus_offers",
  cabs: "cab_offers",
  cruises: "cruise_offers",
  holidays: "holiday_offers",
};

const modelNames: Record<OfferService, string> = {
  flights: "FlightOffer",
  hotels: "HotelOffer",
  buses: "BusOffer",
  cabs: "CabOffer",
  cruises: "CruiseOffer",
  holidays: "HolidayOffer",
};

export function getTravelOfferModel(service: OfferService): Model<TravelOfferRecord> {
  const modelName = modelNames[service];
  return (
    (models[modelName] as Model<TravelOfferRecord> | undefined) ??
    model<TravelOfferRecord>(modelName, travelOfferSchema, collectionNames[service])
  );
}
