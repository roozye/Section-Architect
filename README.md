# Section Architect

**A free, community-driven InDesign section organizer.**

Section Architect is an ExtendScript (`.jsx`) utility for viewing and rearranging document sections from one compact panel. It grew out of a real magazine-production frustration: repeatedly finding section boundaries and using **Move Pages** to rearrange articles.

> **Back up your document before testing.** This is an evolving community project, not an Adobe product.

## What it does

- Lists sections in **document order**, including unnamed sections.
- Displays section name (derived from section marker), start and end pages, page count, and prefix in separate columns, useful with mixed RTL/LTR titles.
- **Up / Down:** reorders adjacent section blocks in the document using a spread-based workaround.
- **Jump:** navigates to the selected section start.
- **Double-click:** invokes InDesign's native **Numbering & Section Options** dialog.
- **Refresh:** reloads the document's current section structure.
- **Col Size:** saves custom column widths.
- **Help:** describes the spread-boundary restriction.

## Screenshot

Add a screenshot at `assets/section-architect.png`, then uncomment this line:

<!-- ![Section Architect panel](assets/section-architect.png) -->

## Download and install

1. Download the latest `.jsx` file from the repository's **Releases** panel (or the source file in the repository).
2. Open InDesign and show **Window > Utilities > Scripts**.
3. Right-click **User** in the Scripts panel and choose **Reveal in Explorer/Finder**.
4. Copy the `.jsx` file into that folder.
5. Double-click the script in InDesign's Scripts panel with a document open.

**Download:** [GitHub Releases](../../releases) (repository-relative link; verify after publishing).

## Using the panel

1. **Save a copy** of the InDesign document.
2. Select a section row.
3. Use **Up** or **Down** to reorder it one neighboring section at a time.
4. Review the resulting pages, spreads, object stacking, numbering and text threads.
5. Use **Jump**, **Refresh**, or double-click to inspect/edit section properties.

## Compatibility

- **Reported tested:** InDesign **21.4.1** (author's magazine workflow).
- **Other versions and operating systems:** community testing needed. Please report successes and failures in Issues.
- Requires InDesign with ExtendScript/JSX support.

## Known limitations and safety

- Sections are page-defined, but the current movement engine **moves whole spreads**. It may split a spread at a section boundary.
- When a detected object crosses a boundary that would need splitting, the script **cancels** that move. The bounding-box check may not cover every object type or layout scenario.
- Splitting a spread may still involve page movement; preservation of every complex layout is **not guaranteed**.
- Undo/rollback is implemented but should not be considered a substitute for a backup.
- Section display names currently come from section markers; an empty marker appears as **Unnamed Section**.
- This tool does not recreate section numbering settings; use InDesign's native dialog for those.

See [TESTING.md](TESTING.md) before using the tool on important publications.

## Report a problem or suggest a feature

Use [Issues](../../issues) and choose **Bug report** or **Feature request**. Include the InDesign version, OS, steps, expected and actual results, and a minimal non-confidential sample if possible.

## Development and history

See [CHANGELOG.md](CHANGELOG.md). Contributions and reproducible tests are welcome.

## License

**License decision pending.** Before advertising the repository as legally open-source, add an explicit OSI-approved `LICENSE` file (for example MIT, if you choose it). Until then, source visibility alone does not grant reuse rights.

## Credits

Concept, production testing and project direction: **Roozbeh Ebadi**. Developed with AI-assisted coding and iterative community feedback. Not affiliated with Adobe.
