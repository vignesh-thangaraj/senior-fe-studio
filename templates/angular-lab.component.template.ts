import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component, signal } from "@angular/core";

/**
 * {{ID}} Angular Starter — {{TITLE}}
 * Auto-mounted at: http://localhost:4200/topics/{{SLUG}}
 *
 * Reproduce the target failure first, implement the fix here without peeking at
 * `./reference/lab.component.ts`, then verify with `npm run test:angular` & `npm run e2e:angular`.
 */
@Component({
  selector: "app-topic-lab",
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-testid="topic-lab-root" style="display:grid; gap:12px;">
      <header>
        <h1 style="margin:0; font-size:20px;">{{ID}} · {{TITLE}} (Angular)</h1>
        <p style="margin:4px 0 0; color:#94a3b8;">{{PROOF_OF_DEPTH}}</p>
      </header>
      <div data-testid="lab-status">{{ status() }}</div>
    </section>
  `,
})
export class LabComponent {
  readonly status = signal("TODO: implement {{ID}} Angular starter reproducing target failure");
}
