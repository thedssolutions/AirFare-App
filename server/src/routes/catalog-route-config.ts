import type { CatalogRouteConfig } from "./catalog-route.factory";

export const catalogRouteConfig = {
  flights: {
    service: "flights",
    searchableFields: {
      from: "origin",
      to: "destination",
      date: "departureDate",
      returnDate: "returnDate",
      tripType: "tripType",
      cabin: "cabin",
    },
  },
  hotels: {
    service: "hotels",
    searchableFields: {
      destination: "destination",
      propertyType: "propertyType",
    },
    minimumFields: { guests: "maxGuests" },
  },
  buses: {
    service: "buses",
    searchableFields: { from: "origin", to: "destination", date: "travelDate" },
  },
  cabs: {
    service: "cabs",
    searchableFields: {
      service: "serviceType",
      pickup: "pickup",
      drop: "drop",
      vehicle: "vehicleType",
    },
  },
  cruises: {
    service: "cruises",
    searchableFields: {
      destination: "destination",
      departure: "departureDate",
      cruiseLine: "cruiseLine",
    },
  },
  holidays: {
    service: "holidays",
    searchableFields: { destination: "destination", region: "region", category: "categories" },
  },
} satisfies Record<string, CatalogRouteConfig>;
