import { flightOfferSchema, flightSearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const flightsRouter = createPublicCatalogRouter(catalogRouteConfig.flights, flightSearchSchema);
export const adminFlightsRouter = createAdminCatalogRouter(catalogRouteConfig.flights, flightOfferSchema);
