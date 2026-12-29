# Section Architect testing checklist

Use a **duplicate** document, preferably one containing realistic magazine artwork. Record the script version, InDesign version, OS, test document characteristics, and outcome for each case.

Status key: **Pass / Fail / Not tested**. A pass means visually and structurally verified, not just that no error appeared.

## Baseline
- [ ] Open a document with several named sections and check document-order sorting.
- [ ] Include unnamed sections and verify start/end/page count.
- [ ] Include mixed Persian/Arabic/English titles and verify column readability.
- [ ] Test Jump, Refresh, Col Size persistence, and double-click Section Options (opens once).

## Reordering
- [ ] Move a middle section Up, then Down; verify page sequence and section start pages.
- [ ] Move a section before the first and after the last section.
- [ ] Test one-page and multi-page sections, odd/even page counts.
- [ ] Verify numbering style, prefixes, markers and parent-page assignments remain correct.
- [ ] Repeat several moves and check the refreshed list against the Pages panel.

## Artwork and spreads
- [ ] Test spreads fully contained inside one section.
- [ ] Test a section boundary inside a spread with **no** crossing objects.
- [ ] Test a boundary with an object crossing it: confirm move is cancelled and document is unchanged.
- [ ] Test grouped, rotated, anchored, locked, hidden-layer and pasteboard objects.
- [ ] Compare **stacking order** of cross-page artwork before and after a permitted move.
- [ ] Compare page positions, spreads, and object layer assignments.

## Text and document integrity
- [ ] Verify threaded text remains threaded and flows correctly.
- [ ] Check overset text, anchored objects, links and parent-page items.
- [ ] Test Undo after successful move and after a cancelled/failed move.
- [ ] Save, close, reopen and compare the document.

## Scale and errors
- [ ] Test a document with many sections and long section markers.
- [ ] Test on other InDesign versions/operating systems.
- [ ] Close the source document while panel is open and confirm graceful handling.
- [ ] Verify no partially changed document remains after an error.

## Test report

- Script version:
- InDesign version:
- OS:
- Pages / sections / spreads:
- Case tested:
- Result (Pass / Fail / Not tested):
- Expected:
- Actual:
- Screenshots or sample document (remove confidential material):
- Reproduction steps:
