import { cabOfferSchema, cabSearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const cabsRouter = createPublicCatalogRouter(catalogRouteConfig.cabs, cabSearchSchema);
export const adminCabsRouter = createAdminCatalogRouter(catalogRouteConfig.cabs, cabOfferSchema);
