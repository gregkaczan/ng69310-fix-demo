import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'broken-group',
  // The shape from angular#69310: the [ngModelGroup] host renders, but its
  // controls do not (classic collapsed accordion/section). On stock
  // @angular/forms 21.2.16 this box never gets ANY ng-* class.
  template: `
    <div class="box" data-box="broken" ngModelGroup="broken">
      <b>"BROKEN" shape</b> — group with no rendered controls (collapsed section).<br />
      With the patch it is green (valid) and turns yellow on markAllAsTouched().
    </div>
  `,
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BrokenGroupComponent {}

@Component({
  selector: 'control-group',
  template: `
    <div class="box" data-box="control" ngModelGroup="control">
      <b>CONTROL group</b> — input rendered in the same view (always worked).<br />
      <input name="field" ngModel required placeholder="required field" />
    </div>
  `,
  imports: [FormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: NgForm }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ControlGroupComponent {}

@Component({
  selector: 'app-root',
  template: `
    <h2>angular#69310 — demo of the proposed @angular/forms fix</h2>
    <p>
      Zoneless + OnPush. Both boxes are styled <i>only</i> via the ng-* status
      classes on their <code>[ngModelGroup]</code> hosts. On stock 21.2.16 the
      first box never receives any class
      (<a href="https://github.com/angular/angular/issues/69310">issue repro</a>);
      here <code>patch-package</code> applies the proposed fix, so both work.
    </p>
    <form>
      <broken-group />
      <control-group />
    </form>
    <button type="button" (click)="touchAll()">form.markAllAsTouched()</button>
    <pre>{{ snapshot() }}</pre>
  `,
  imports: [FormsModule, BrokenGroupComponent, ControlGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AppComponent {
  @ViewChild(NgForm) ngForm!: NgForm;

  protected readonly snapshot = signal('waiting for first snapshot…');

  constructor() {
    // Poll the live DOM classes + model state so the proof is visible as text,
    // independently of the styling.
    setInterval(() => this.snapshot.set(this.takeSnapshot()), 500);
  }

  protected touchAll(): void {
    this.ngForm.form.markAllAsTouched();
  }

  private takeSnapshot(): string {
    return Array.from(document.querySelectorAll<HTMLElement>('.box'))
      .map((box) => {
        const name = box.dataset['box'];
        const model = this.ngForm?.form.get(name!);
        const classes =
          Array.from(box.classList)
            .filter((c) => c.startsWith('ng-'))
            .join(' ') || '(none!)';
        return (
          `${name}: model {valid: ${model?.valid}, touched: ${model?.touched}}\n` +
          `  DOM classes: ${classes}`
        );
      })
      .join('\n');
  }
}

bootstrapApplication(AppComponent, {
  providers: [provideZonelessChangeDetection()],
});
