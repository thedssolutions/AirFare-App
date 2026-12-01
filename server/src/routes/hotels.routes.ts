import { hotelOfferSchema, hotelSearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const hotelsRouter = createPublicCatalogRouter(catalogRouteConfig.hotels, hotelSearchSchema);
export const adminHotelsRouter = createAdminCatalogRouter(catalogRouteConfig.hotels, hotelOfferSchema);
