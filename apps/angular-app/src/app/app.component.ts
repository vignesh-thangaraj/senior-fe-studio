import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { TOPIC_NAV } from "./topic-routes.generated";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div style="display:grid; grid-template-columns:250px minmax(0,1fr); min-height:100vh;">
      <aside style="border-right:1px solid #1e293b; padding:18px 14px; display:grid; gap:10px; align-content:start;">
        <strong style="font-size:15px;">Senior FE Studio · Angular</strong>
        <a routerLink="/grid" routerLinkActive="active">Shared Server Grid</a>
        <div style="margin-top:8px; font-size:11px; text-transform:uppercase; color:#64748b;">Published Topics</div>
        @for (t of topics; track t.slug) {
          <a [routerLink]="['/topics', t.slug]" routerLinkActive="active" style="font-size:13px;">
            {{ t.id }} · {{ t.title }}
          </a>
        } @empty {
          <span style="color:#64748b; font-size:12px;">No topics built yet.</span>
        }
      </aside>
      <main style="padding:22px 24px;">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppComponent {
  readonly topics = TOPIC_NAV;
}
