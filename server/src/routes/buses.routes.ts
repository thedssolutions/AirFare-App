import { busOfferSchema, busSearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const busesRouter = createPublicCatalogRouter(catalogRouteConfig.buses, busSearchSchema);
export const adminBusesRouter = createAdminCatalogRouter(catalogRouteConfig.buses, busOfferSchema);
