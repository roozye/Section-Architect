#target InDesign
#targetengine "SectionArchitectEngine"
//V0.4.1 - The script error for split spreads has a more clear message now.

(function ()
{
    if (app.documents.length === 0)
    {
        alert("Please open an InDesign document first.");
        return;
    }

    var doc = app.activeDocument;
    var blocks = [];

    // =====================================================
    // COLUMN SETTINGS
    // =====================================================

	var SETTINGS_KEY =
		"SectionArchitect_ColumnWidths_v5";

    var DEFAULT_COLS = [
        250, // Section Name
        70,  // Start
        70,  // End
        70,  // Pages
        120  // Prefix
    ];

    var COLUMN_NAMES = [
        "Section Name",
        "Start",
        "End",
        "Pages",
        "Prefix"
    ];

    function copyArray(arr)
    {
        return arr.slice(0);
    }

    function validWidth(value)
    {
        var n = Number(value);

        return (
            isFinite(n) &&
            n >= 40 &&
            n <= 2000 &&
            Math.floor(n) === n
        );
    }

    function loadColumnWidths()
    {
        var saved = "";

        try
        {
            saved = app.extractLabel(SETTINGS_KEY);
        }
        catch (e)
        {
            return copyArray(DEFAULT_COLS);
        }

        if (!saved)
        {
            return copyArray(DEFAULT_COLS);
        }

        var values = saved.split(",");

        if (values.length !== DEFAULT_COLS.length)
        {
            return copyArray(DEFAULT_COLS);
        }

        var result = [];

        for (var i = 0; i < values.length; i++)
        {
            var n = Number(values[i]);

            if (!validWidth(n))
            {
                return copyArray(DEFAULT_COLS);
            }

            result.push(n);
        }

        return result;
    }

    function saveColumnWidths(widths)
    {
        app.insertLabel(
            SETTINGS_KEY,
            widths.join(",")
        );
    }

    var columnWidths = loadColumnWidths();

    // =====================================================
    // DOCUMENT VALIDATION
    // =====================================================

    function documentAvailable()
    {
        try
        {
            return doc.isValid;
        }
        catch (e)
        {
            return false;
        }
    }

    // =====================================================
    // SECTION SORTING
    // =====================================================

    function getOrderedSections()
    {
        var sections = [];

        for (var i = 0; i < doc.sections.length; i++)
        {
            sections.push(doc.sections[i]);
        }

        sections.sort(function (a, b)
        {
            return (
                a.pageStart.documentOffset -
                b.pageStart.documentOffset
            );
        });

        return sections;
    }

    // =====================================================
    // BUILD SECTION BLOCKS
    // =====================================================

    function buildBlocks()
    {
        blocks = [];

        if (!documentAvailable())
        {
            return;
        }

        var sections = getOrderedSections();

        for (var i = 0; i < sections.length; i++)
        {
            var section = sections[i];

            var startOffset =
                section.pageStart.documentOffset;

            var endOffset;

            if (i < sections.length - 1)
            {
                endOffset =
                    sections[i + 1]
                        .pageStart.documentOffset - 1;
            }
            else
            {
                endOffset = doc.pages.length - 1;
            }

            if (
                startOffset < 0 ||
                endOffset < startOffset ||
                endOffset >= doc.pages.length
            )
            {
                continue;
            }

            var marker = "";

            try
            {
                marker = String(section.marker);
            }
            catch (e)
            {
                marker = "";
            }

            var prefix = "";

            try
            {
                prefix = String(section.sectionPrefix);
            }
            catch (e)
            {
                prefix = "";
            }

            var displayName =
                marker !== "" ?
                marker :
                "Unnamed Section";

            blocks.push({
                section: section,
                displayName: displayName,
                marker: marker,
                prefix: prefix,

                startOffset: startOffset,
                endOffset: endOffset,

                startPage:
                    doc.pages[startOffset].name,

                endPage:
                    doc.pages[endOffset].name,

                pageCount:
                    endOffset - startOffset + 1
            });
        }
    }

    // =====================================================
    // MAIN WINDOW
    // =====================================================

    var win = new Window(
        "palette",
        "Section Architect v0.4.1",
        undefined,
        {
            resizeable: true
        }
    );

    win.orientation = "column";
    win.alignChildren = ["fill", "fill"];
    win.spacing = 10;
    win.margins = 12;

    // =====================================================
    // MULTI-COLUMN LIST
    // =====================================================

    var listBox = win.add(
        "listbox",
        undefined,
        [],
        {
            multiselect: false,
            numberOfColumns: 5,
            showHeaders: true,
            columnTitles: COLUMN_NAMES,
            columnWidths: columnWidths
        }
    );

    listBox.preferredSize = [900, 450];

    function rebuildList(selectedId)
    {
        listBox.removeAll();

        var selectedIndex = -1;

        for (var i = 0; i < blocks.length; i++)
        {
            var b = blocks[i];

            var item = listBox.add(
                "item",
                b.displayName
            );

            item.subItems[0].text = b.startPage;
            item.subItems[1].text = b.endPage;
            item.subItems[2].text = String(b.pageCount);
            item.subItems[3].text = b.prefix;

            if (
                selectedId !== null &&
                b.section.id === selectedId
            )
            {
                selectedIndex = i;
            }
        }

        if (selectedIndex >= 0)
        {
            listBox.selection = selectedIndex;
        }
    }

    function refreshSections(selectedId)
    {
        if (!documentAvailable())
        {
            alert("The original document is no longer open.");
            return;
        }

        try
        {
            buildBlocks();
            rebuildList(selectedId);
        }
        catch (e)
        {
            alert(
                "Could not refresh sections:\r" +
                e
            );
        }
    }

// =====================================================
// MOVE SECTIONS AS WHOLE SPREADS
// =====================================================

// How far an item may poke over a page edge before it counts
// as cross-page (in the document's ruler units).
var CROSS_TOLERANCE = 0.5;

function pageAt(offset)
{
    return doc.pages[offset];
}

// True if the boundary before this page falls inside a spread.
function cutsSpread(offset)
{
    if (offset <= 0 || offset >= doc.pages.length)
        return false;

    return pageAt(offset - 1).parent.id === pageAt(offset).parent.id;
}

// Stop if any object lies across the edge where the spread must be cut.
function checkCrossingItems(offset)
{
    var left = pageAt(offset - 1);
    var right = pageAt(offset);

    var x = right.bounds[1] >= left.bounds[1] ?
        right.bounds[1] :
        right.bounds[3];   // right-to-left binding

    var items = right.parent.pageItems;

    for (var i = 0; i < items.length; i++)
    {
        var b = items[i].visibleBounds;

        if (b[1] < x - CROSS_TOLERANCE && b[3] > x + CROSS_TOLERANCE)
        {
            throw new Error(
                "An object crosses pages " + left.name + " and " +
                right.name + ", which belong to different sections.\r" +
                "Move or split that object, or move the section start."
            );
        }
    }
}

// Separate a spread shared by two sections.
function splitSpread(offset)
{
    var spread = pageAt(offset).parent;
    var spreadId = spread.id;
    var ids = [];
    var i;

    for (i = offset; i < doc.pages.length; i++)
    {
        if (pageAt(i).parent.id !== spreadId)
            break;

        ids.push(pageAt(i).id);
    }

    doc.pages.itemByID(ids[0]).move(LocationOptions.AFTER, spread);

    for (i = 1; i < ids.length; i++)
    {
        doc.pages.itemByID(ids[i]).move(
            LocationOptions.AFTER,
            doc.pages.itemByID(ids[i - 1])
        );
    }

    if (cutsSpread(offset))
        throw new Error("Could not split the shared spread.");
}

// Move section blocks[idx] in front of blocks[idx - 1].
function swapWithPrevious(idx)
{
    var current = blocks[idx];
    var previous = blocks[idx - 1];

    var boundaries = [
        previous.startOffset,
        current.startOffset,
        current.endOffset + 1
    ];

    var oldShuffle = doc.documentPreferences.allowPageShuffle;
    var oldOrigin = doc.viewPreferences.rulerOrigin;
    var intact = [];
    var i, j;

    try
    {
        // Item and page bounds must share one coordinate system.
        doc.viewPreferences.rulerOrigin = RulerOrigin.SPREAD_ORIGIN;

        // Check every cut before changing any page.
        for (i = 0; i < boundaries.length; i++)
        {
            if (cutsSpread(boundaries[i]))
                checkCrossingItems(boundaries[i]);
        }

        // Keeps InDesign from re-pairing pages during the move.
        doc.documentPreferences.allowPageShuffle = false;

        for (i = 0; i < boundaries.length; i++)
        {
            if (cutsSpread(boundaries[i]))
                splitSpread(boundaries[i]);
        }

        // Remember which pages belong together.
        for (i = 0; i < doc.spreads.length; i++)
        {
            var pages = doc.spreads[i].pages;
            var group = [];

            for (j = 0; j < pages.length; j++)
                group.push(pages[j].id);

            intact.push(group);
        }

        // Collect IDs first: indexes change as spreads move.
        var spreadIds = [];
        var lastId = null;

        for (i = current.startOffset; i <= current.endOffset; i++)
        {
            var id = pageAt(i).parent.id;

            if (id !== lastId)
            {
                spreadIds.push(id);
                lastId = id;
            }
        }

        var anchorId = pageAt(previous.startOffset).parent.id;

        for (i = 0; i < spreadIds.length; i++)
        {
            doc.spreads.itemByID(spreadIds[i]).move(
                LocationOptions.BEFORE,
                doc.spreads.itemByID(anchorId)
            );
        }
    }
    finally
    {
        doc.documentPreferences.allowPageShuffle = oldShuffle;
        doc.viewPreferences.rulerOrigin = oldOrigin;
    }

    // Safety net: no spread may have been broken apart by the move.
    for (i = 0; i < intact.length; i++)
    {
        var first = doc.pages.itemByID(intact[i][0]).parent.id;

        for (j = 1; j < intact[i].length; j++)
        {
            if (doc.pages.itemByID(intact[i][j]).parent.id !== first)
                throw new Error("InDesign reshuffled a spread.");
        }
    }
}

function runMove(idx, label, selectedId)
{
    var undoLabel = "Section Architect - " + label;

    try
    {
        app.doScript(
            function()
            {
                swapWithPrevious(idx);
            },
            ScriptLanguage.JAVASCRIPT,
            undefined,
            UndoModes.ENTIRE_SCRIPT,
            undoLabel
        );
    }
    catch(e)
    {
        // Roll back anything half done.
        if (doc.undoName === undoLabel)
            doc.undo();

        alert(label + " cancelled:\r" + e.message + "\rCheck whether section and/or its neighbor sections has split spread/s");
    }

    refreshSections(selectedId);
    updateStatus();
}

    // =====================================================
    // BUTTON ROW
    // =====================================================

    var buttonRow = win.add("group");

    buttonRow.orientation = "row";
    buttonRow.alignChildren = ["center", "center"];
    buttonRow.alignment = "left";

    var btnUp = buttonRow.add(
        "button",
        undefined,
        "Up"
    );

    var btnDown = buttonRow.add(
        "button",
        undefined,
        "Down"
    );

    var btnJump = buttonRow.add(
        "button",
        undefined,
        "Jump"
    );

    var btnRefresh = buttonRow.add(
        "button",
        undefined,
        "Refresh"
    );

    var btnColSize = buttonRow.add(
        "button",
        undefined,
        "Col Size..."
    );
	var btnHelp =
	buttonRow.add(
		"button",
		undefined,
		"Help..."
	);


    // =====================================================
    // STATUS
    // =====================================================

    var statusText = win.add(
        "statictext",
        undefined,
        "Ready"
    );

    statusText.alignment = "fill";

    function updateStatus()
    {
        statusText.text =
            blocks.length +
            " sections | Up/Down moves whole spreads.";
    }

    // =====================================================
    // UP BUTTON
    // =====================================================

btnUp.onClick = function()
{
    if (!listBox.selection || !documentAvailable())
        return;

    var idx = listBox.selection.index;
    var id = blocks[idx].section.id;

    buildBlocks(); // the document may have changed

    if (idx <= 0 || idx >= blocks.length || blocks[idx].section.id !== id)
    {
        refreshSections(id);
        return;
    }

    runMove(idx, "Move Up", id);
};

    // =====================================================
    // DOWN BUTTON
    // =====================================================

btnDown.onClick = function()
{
    if (!listBox.selection || !documentAvailable())
        return;

    var idx = listBox.selection.index;
    var id = blocks[idx].section.id;

    buildBlocks();

    if (idx >= blocks.length - 1 || blocks[idx].section.id !== id)
    {
        refreshSections(id);
        return;
    }

    // Moving down = moving the next section up.
    runMove(idx + 1, "Move Down", id);
};

    // =====================================================
    // JUMP
    // =====================================================

    function jumpToSelectedSection()
    {
        if (!listBox.selection)
        {
            return;
        }

        if (!documentAvailable())
        {
            alert("The document is no longer available.");
            return;
        }

        var block = blocks[listBox.selection.index];

        try
        {
            var page = block.section.pageStart;

            app.activeDocument = doc;

            app.activeWindow.activePage = page;
        }
        catch (e)
        {
            alert(
                "Could not jump to section:\r" +
                e
            );
        }
    }

    btnJump.onClick = function ()
    {
        jumpToSelectedSection();
    };

    // =====================================================
    // REFRESH
    // =====================================================

    btnRefresh.onClick = function ()
    {
        var selectedId = null;

        if (listBox.selection)
        {
            selectedId =
                blocks[listBox.selection.index].section.id;
        }

        refreshSections(selectedId);

        updateStatus();
    };

    // =====================================================
    // COLUMN SIZE DIALOG
    // =====================================================

    btnColSize.onClick = function ()
    {
        var dialog = new Window(
            "dialog",
            "Section Architect - Column Sizes"
        );

        dialog.orientation = "column";
        dialog.alignChildren = ["fill", "top"];
        dialog.spacing = 10;
        dialog.margins = 16;

        var fields = [];

        function addWidthField(label, value)
        {
            var row = dialog.add("group");

            row.orientation = "row";
            row.alignChildren = ["left", "center"];

            var caption = row.add(
                "statictext",
                undefined,
                label
            );

            caption.preferredSize.width = 130;

            var field = row.add(
                "edittext",
                undefined,
                String(value)
            );

            field.characters = 7;

            return field;
        }

        for (var i = 0; i < COLUMN_NAMES.length; i++)
        {
            fields.push(
                addWidthField(
                    COLUMN_NAMES[i],
                    columnWidths[i]
                )
            );
        }

        var buttons = dialog.add("group");

        buttons.alignment = "center";

        var btnReset = buttons.add(
            "button",
            undefined,
            "Reset"
        );

        var btnApply = buttons.add(
            "button",
            undefined,
            "Apply",
            {
                name: "ok"
            }
        );

        var btnCancel = buttons.add(
            "button",
            undefined,
            "Cancel",
            {
                name: "cancel"
            }
        );

        btnReset.onClick = function ()
        {
            for (var i = 0; i < fields.length; i++)
            {
                fields[i].text = String(DEFAULT_COLS[i]);
            }
        };

        btnApply.onClick = function ()
        {
            var newWidths = [];

            for (var i = 0; i < fields.length; i++)
            {
                var text = fields[i].text;
                var value = Number(text);

                if (
                    !/^\d+$/.test(text) ||
                    !validWidth(value)
                )
                {
                    alert(
                        "Invalid width for " +
                        COLUMN_NAMES[i] +
                        ".\rEnter a whole number between 40 and 2000."
                    );

                    return;
                }

                newWidths.push(value);
            }

            try
            {
                saveColumnWidths(newWidths);
                columnWidths = newWidths;

                dialog.close(1);
            }
            catch (e)
            {
                alert(
                    "Could not save column settings:\r" +
                    e
                );
            }
        };

        btnCancel.onClick = function ()
        {
            dialog.close(0);
        };

        if (dialog.show() === 1)
        {
            alert(
                "Column widths saved.\r\r" +
                "Close and reopen Section Architect " +
                "to apply the new widths."
            );
        }
    };

// =====================================================
// DOUBLE CLICK - NUMBERING & SECTION OPTIONS
// =====================================================

listBox.onDoubleClick = function ()
{
    if (!listBox.selection)
        return;

    if (!documentAvailable())
        return;

    var block =
        blocks[listBox.selection.index];

    var selectedSection =
        block.section;

    try
    {
        // Navigate to the section's starting page
        app.activeDocument = doc;

        app.activeWindow.activePage =
            selectedSection.pageStart;

        // Open InDesign's native dialog
var action =
    app.menuActions.itemByID(23818);

        if (action.isValid && action.enabled)
        {
            action.invoke();
        }
        else
        {
            alert(
                "Numbering & Section Options " +
                "is currently unavailable."
            );
        }
    }
    catch(e)
    {
        alert(
            "Could not open Section Options:\r" +
            e
        );
    }

    // Refresh after the dialog closes
    refreshSections(selectedSection.id);
    updateStatus();
};

    // =====================================================
    // WINDOW RESIZING
    // =====================================================

    win.onResizing = function ()
    {
        this.layout.resize();
    };

    win.onResize = function ()
    {
        this.layout.resize();
    };

    // =====================================================
    // INITIALIZE
    // =====================================================

    refreshSections(null);
    updateStatus();

    win.center();
    win.show();
	
	// =====================================================
    // HELP
    // =====================================================
	btnHelp.onClick = function()
	{
		alert(
			"This script is simply a section (page range) re-orderer.\nSections move as whole spreads. A spread shared by two sections is split, unless an object crosses between them (the move is then cancelled).\n\n*** Double-click a list entry to open Numbering & Section Options dialog easily \n\n*** Column size dialog is for versions of Indesign, which might not support list size handles. So anyways, users can change column sizes nummerically and precisely."
			);
	}

})();