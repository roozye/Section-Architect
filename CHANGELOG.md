# Changelog

This log summarizes development milestones discussed during the project. Exact release dates have not been verified.

## v0.4.1 (reviewed development build)
- Spread-based adjacent-section movement with boundary checks and conditional spread splitting.
- Attempted one-step Undo and rollback on errors.
- Selection restoration by section ID.
- Clearer warning when section movement encounters crossing objects.
- Help button and five-column layout.

## v0.4 (public preview, reported)
- First publicly shared version of Section Architect.
- Section list and section movement workflow.
- Known limitation: movement across certain shared spreads may be cancelled to protect artwork.

## Earlier prototypes (v0.1–v0.3)
- Sorted sections by `pageStart.documentOffset` rather than collection order.
- Added page ranges/counts, navigation and refresh.
- Introduced multi-column ScriptUI list and saved column widths.
- Tested page-by-page and page-range movement; cross-page stacking issues motivated the later spread-based workaround.

> Please reconcile these notes with actual tagged GitHub releases before treating them as an authoritative release history.
