import { holidayOfferSchema, holidaySearchSchema } from "../validators/catalog.validators";
import { createAdminCatalogRouter, createPublicCatalogRouter } from "./catalog-route.factory";
import { catalogRouteConfig } from "./catalog-route-config";

export const holidaysRouter = createPublicCatalogRouter(catalogRouteConfig.holidays, holidaySearchSchema);
export const adminHolidaysRouter = createAdminCatalogRouter(catalogRouteConfig.holidays, holidayOfferSchema);
