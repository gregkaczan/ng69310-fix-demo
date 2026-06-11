# angular#69310 fix demo — patched `@angular/forms`

Companion demo for [angular/angular#69310](https://github.com/angular/angular/issues/69310)
(`ngModelGroup` status classes never update in OnPush views when the group has no
rendered controls, zoneless) and the PR that fixes it.

**Run it on StackBlitz:** https://stackblitz.com/github/gregkaczan/ng69310-fix-demo

## What it shows

Two `[ngModelGroup]` boxes in a zoneless, OnPush app, styled **only** via their
`ng-*` status classes:

- **"BROKEN" shape** — the group host renders, its controls don't (collapsed
  section). On stock `@angular/forms` 21.2.16 it never receives any `ng-*` class
  ([broken-state repro](https://stackblitz.com/edit/1lsi1efp?file=src%2Fmain.ts)).
- **CONTROL group** — identical component with an `<input ngModel>` rendered;
  always worked.

This repo applies the proposed fix to `@angular/forms` 21.2.16 via
[`patch-package`](patches/%40angular%2Bforms%2B21.2.16.patch) (the FESM mirror of
the TypeScript source change in the PR), so **both** boxes get their classes and
react to `form.markAllAsTouched()`.

## The fix (source form)

1. `AbstractControlDirective` gets an internal `_controlResolved` signal.
2. The `AbstractControlStatus` host-binding getters read it, so the first
   binding pass always creates a reactive dependency — even while `control` is
   still `null`.
3. `NgForm`'s deferred `addControl` / `addFormGroup` callbacks set it once the
   control is registered, waking the host view.

## See the bug instead

Delete `patches/`, remove the `postinstall` script, reinstall, and the
"BROKEN" box stays gray with `DOM classes: (none!)` forever.
