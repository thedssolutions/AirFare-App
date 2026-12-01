import assert from "node:assert/strict";
import test from "node:test";
import { busOfferSchema, flightOfferSchema, hotelOfferSchema } from "./catalog.validators";

test("validates category-specific offers and fixed price units", () => {
  const flight = flightOfferSchema.safeParse({
    slug: "delhi-to-london",
    name: "Delhi to London",
    summary: "One-way flight option",
    price: 52000,
    currency: "inr",
    priceUnit: "per_person",
    attributes: {
      origin: "Delhi",
      destination: "London",
      tripType: "oneway",
      departureDate: "2027-01-15",
      cabin: "Economy",
      seatsAvailable: 4,
    },
  });
  const hotel = hotelOfferSchema.safeParse({
    slug: "goa-family-resort",
    name: "Goa family resort",
    summary: "Family rooms near the beach",
    price: 8000,
    currency: "INR",
    priceUnit: "per_night",
    attributes: {
      destination: "Goa",
      propertyName: "Beach Resort",
      propertyType: "Resort",
      maxGuests: 4,
      roomType: "Family room",
      amenities: ["Pool"],
    },
  });

  assert.equal(flight.success, true);
  assert.equal(hotel.success, true);
});

test("rejects invalid flight dates, inconsistent round trips, and invalid price units", () => {
  const result = flightOfferSchema.safeParse({
    slug: "invalid-flight",
    name: "Invalid flight",
    summary: "Bad flight data",
    price: -1,
    currency: "INR",
    priceUnit: "per_night",
    attributes: {
      origin: "Delhi",
      destination: "London",
      tripType: "round",
      departureDate: "2027-02-31",
      cabin: "Economy",
      seatsAvailable: 4,
    },
  });

  assert.equal(result.success, false);
});

test("validates route-specific bus fields instead of accepting arbitrary attributes", () => {
  const result = busOfferSchema.safeParse({
    slug: "delhi-chandigarh",
    name: "Delhi to Chandigarh",
    summary: "Coach service",
    price: 900,
    currency: "INR",
    priceUnit: "per_seat",
    attributes: {
      origin: "Delhi",
      destination: "Chandigarh",
      travelDate: "2027-03-10",
      operator: "Example Coaches",
      departureTime: "22:00",
      arrivalTime: "05:00",
      coachType: "Sleeper",
      seatsAvailable: 20,
      injected: true,
    },
  });

  assert.equal(result.success, false);
});
