import { type ApplicationConfig } from "@angular/core";
import { provideHttpClient, withFetch } from "@angular/common/http";
import { provideRouter } from "@angular/router";
import { SharedGridComponent } from "./grid/shared-grid.component";
import { TOPIC_ROUTES } from "./topic-routes.generated";

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withFetch()),
    provideRouter([
      { path: "", pathMatch: "full", redirectTo: "grid" },
      { path: "grid", component: SharedGridComponent },
      ...TOPIC_ROUTES,
    ]),
  ],
};
