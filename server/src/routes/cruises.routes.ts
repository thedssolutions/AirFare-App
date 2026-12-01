import { cruiseOfferSchema, cruiseSearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const cruisesRouter = createPublicCatalogRouter(catalogRouteConfig.cruises, cruiseSearchSchema);
export const adminCruisesRouter = createAdminCatalogRouter(catalogRouteConfig.cruises, cruiseOfferSchema);
