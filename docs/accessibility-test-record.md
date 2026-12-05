# Scannity Accessibility Test Record

Use this record for every release candidate. Do not mark a device-dependent item complete from code inspection alone.

## Device and environment

- Device:
- Android version:
- Browser:
- Scannity commit:
- Date:
- Tester:

## TalkBack pass

- [ ] First screen has a clear page title.
- [ ] Main actions are announced with purpose, not only icon names.
- [ ] Camera permission prompt is understandable before scanning starts.
- [ ] Scan, import, rotate, remove and reorder controls are reachable in a logical order.
- [ ] Reordered pages announce the new position.
- [ ] OCR progress, success and failure are announced through a live region.
- [ ] Export format and destination controls have visible labels and accessible names.
- [ ] Decoded QR/barcode content is read as text and is not opened automatically.
- [ ] Any external-link action is separately labeled and requires an explicit user gesture.
- [ ] Settings, backup, restore and clear-cache actions have confirmation or recovery text.
- [ ] Focus returns to a sensible control after dialogs close.

## Large text and narrow layout

- [ ] 200% text size does not hide the primary action.
- [ ] 320px-wide layout remains usable without horizontal scrolling.
- [ ] Long filenames wrap or truncate without hiding the file type.
- [ ] Tables and document previews remain scrollable with an accessible name.
- [ ] Error and status text remains visible and is announced.

## Privacy and safety

- [ ] Scan contents remain local during the tested flow.
- [ ] Camera access is requested only after the user starts scanning.
- [ ] Decoded content is not auto-opened.
- [ ] Backup and restore clearly explain where files are written.
- [ ] Clear-cache wording distinguishes temporary engines from saved scans.
- [ ] Test evidence includes screenshots or notes for any network request observed.

## Result

- Status: Pass / Fail / Blocked
- Blocking issues:
- Follow-up issue links:
