import React from "react";
import { Datatable, runDatatableQuery, Badge, Avatar, Alert, Text, Progress, Button, Tooltip } from "twico-ui";
import { makePeople, usd, STATUS_TONE } from "./_datatableData.js";

/* ------------------------------------------------------------------ icons */
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3z" /><path d="M3 7l9 6 9-6" /></svg>
);
const PencilIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
);
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
);

/* --------------------------------------------------- shared display helpers */
const ROLE_OPTIONS = ["Admin", "Editor", "Viewer"];
const DEPARTMENT_OPTIONS = ["Engineering", "Design", "Sales", "Marketing", "Support", "Finance"];
const STATUS_OPTIONS = ["active", "invited", "suspended"];
const COUNTRY_OPTIONS = ["US", "GB", "DE", "ID", "JP", "BR", "CA", "AU"];

const StatusBadge = (v) => (
  <Badge tone={STATUS_TONE[v] || "neutral"} variant="soft" dot>
    {v}
  </Badge>
);

const NameCell = (v, row) => (
  <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2-5)" }}>
    <Avatar name={v} size="sm" />
    <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
      <span style={{ fontWeight: 600 }}>{v}</span>
      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-subtle)" }}>{row.email}</span>
    </span>
  </span>
);

/* ================================================================== 1. SERVER */
// The single in-memory "database" the simulated backend queries against. In a
// real app this lives behind your API; `runDatatableQuery` (from twico-ui)
// applies the grid's own filter/sort/search/paging semantics so a fake or real
// backend returns exactly what client mode would.
const DB = makePeople(300);

/** @type {import("twico-ui").DatatableColumn[]} */
const SERVER_COLUMNS = [
  { field: "name", headerName: "Name", width: 230, renderCell: NameCell },
  { field: "role", headerName: "Role", width: 120, editable: true, editType: "select", valueOptions: ROLE_OPTIONS },
  { field: "department", headerName: "Department", width: 150, editable: true, editType: "select", valueOptions: DEPARTMENT_OPTIONS },
  {
    field: "status", headerName: "Status", width: 130,
    editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge,
  },
  { field: "country", headerName: "Country", width: 110, valueOptions: COUNTRY_OPTIONS },
  { field: "seats", headerName: "Seats", type: "number", width: 100, editable: true, aggregation: "sum" },
  {
    field: "mrr", headerName: "MRR", type: "number", width: 120,
    aggregation: "sum", valueFormatter: (v) => usd(v),
  },
  {
    field: "salary", headerName: "Salary", type: "number", width: 140,
    editable: true, aggregation: "avg", valueFormatter: (v) => usd(v),
  },
];

const SERVER_PAGE_SIZE = 10;

// Stands in for your backend: runDatatableQuery does the filter/sort/search/page
// work; you only add app-specific totals over the filtered set for the footer.
function load(q) {
  const { rows, total, filtered } = runDatatableQuery(DB, q, { columns: SERVER_COLUMNS });
  const sum = (k) => filtered.reduce((n, r) => n + Number(r[k] || 0), 0);
  const agg = {
    salary: { sum: sum("salary"), avg: total ? Math.round(sum("salary") / total) : 0 },
    mrr: { sum: sum("mrr") },
    seats: { sum: sum("seats") },
  };
  return { rows, total, agg, loading: false };
}

function ServerSideDemo() {
  const reqId = React.useRef(0);
  // Remember the active query so a write (edit / batch / delete) can re-fetch the
  // same page after it mutates the backing "database".
  const lastQuery = React.useRef({ page: 0, pageSize: SERVER_PAGE_SIZE, sort: null, filters: [], quickFilter: "" });
  const [state, setState] = React.useState(() => load(lastQuery.current));

  const fetchPage = React.useCallback((q) => {
    lastQuery.current = q;
    const id = ++reqId.current;
    setState((s) => ({ ...s, loading: true }));
    // Fake network latency; only the LATEST request is allowed to win.
    setTimeout(() => {
      if (id !== reqId.current) return; // stale response — drop it.
      setState(load(q));
    }, 350);
  }, []);

  const handleServerChange = React.useCallback((q) => fetchPage(q), [fetchPage]);

  // All three writes persist to the server (mutate DB) then re-fetch the current page.
  const handleRowUpdate = React.useCallback((updated) => {
    const i = DB.findIndex((r) => r.id === updated.id);
    if (i >= 0) DB[i] = updated;
    fetchPage(lastQuery.current);
  }, [fetchPage]);

  const handleBatchUpdate = React.useCallback((changed) => {
    for (const c of changed) {
      const i = DB.findIndex((r) => r.id === c.id);
      if (i >= 0) DB[i] = c;
    }
    fetchPage(lastQuery.current);
  }, [fetchPage]);

  const batchActions = React.useMemo(() => [
    {
      label: "Delete", danger: true,
      onClick: (keys, rows, clear) => {
        for (const k of keys) {
          const i = DB.findIndex((r) => r.id === k);
          if (i >= 0) DB.splice(i, 1);
        }
        clear();
        fetchPage(lastQuery.current);
      },
    },
  ], [fetchPage]);

  // Data columns + a per-row actions column. The single-row Delete is also a
  // server write: it removes the row from the backend and re-fetches the page.
  const columns = React.useMemo(() => /** @type {import("twico-ui").DatatableColumn[]} */ ([
    ...SERVER_COLUMNS,
    {
      field: "actions", headerName: "Actions", type: "actions", width: 96,
      getActions: (row) => [
        { icon: <MailIcon />, label: "Email", onClick: () => {} },
        {
          icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true,
          onClick: () => {
            const i = DB.findIndex((r) => r.id === row.id);
            if (i >= 0) DB.splice(i, 1);
            fetchPage(lastQuery.current);
          },
        },
      ],
    },
  ]), [fetchPage]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <Alert tone="info" title="Simulated backend">
        <Text size="sm" tone="muted" style={{ margin: 0 }}>
          The same Datatable, in server mode against a 300-row &ldquo;backend.&rdquo; Everything
          round-trips through the server: sorting, the per-column filter panel, quick search, paging,
          and the footer totals (onServerChange). So do all the writes — double-click an editable
          cell (onRowUpdate), tick rows and hit Edit to batch-update a column (onBatchUpdate), delete
          the selected rows (batch action), or delete a single row from its ⋮ menu. Each write
          mutates the backend and re-fetches the current page; the skeleton shows while a request is
          in flight and stale responses are dropped.
        </Text>
      </Alert>
      <Datatable
        serverMode
        rows={state.rows}
        rowCount={state.total}
        loading={state.loading}
        onServerChange={handleServerChange}
        onRowUpdate={handleRowUpdate}
        onBatchUpdate={handleBatchUpdate}
        checkboxSelection
        batchActions={batchActions}
        aggregationValues={state.agg}
        showAggregation
        pageSize={SERVER_PAGE_SIZE}
        pageSizeOptions={[10, 25, 50]}
        height={420}
        columns={columns}
      />
    </div>
  );
}

/* ================================================================ 2. GROUPING */
function GroupingDemo() {
  const data = React.useMemo(() => makePeople(36), []);
  return (
    <Datatable
      rows={data}
      rowGrouping={["department"]}
      showAggregation
      height={440}
      columns={[
        { field: "department", headerName: "Department", width: 160 },
        { field: "name", headerName: "Name", width: 200, aggregation: "count" },
        { field: "role", headerName: "Role", width: 120 },
        { field: "status", headerName: "Status", width: 130, renderCell: StatusBadge },
        { field: "seats", headerName: "Seats", type: "number", width: 110, aggregation: "sum" },
        { field: "mrr", headerName: "MRR", type: "number", width: 130, aggregation: "sum", valueFormatter: (v) => usd(v) },
        { field: "salary", headerName: "Salary", type: "number", width: 140, aggregation: "avg", valueFormatter: (v) => usd(v) },
      ]}
    />
  );
}

/* =================================================================== 3. PIVOT */
function PivotDemo() {
  const data = React.useMemo(() => makePeople(48), []);
  return (
    <Datatable
      rows={data}
      pivotMode
      pivot={{
        rows: ["department"],
        columns: ["role"],
        values: [{ field: "mrr", agg: "sum", label: "MRR", valueFormatter: (v) => usd(v) }],
      }}
      height={400}
      columns={[
        { field: "department", headerName: "Department" },
        { field: "role", headerName: "Role" },
        { field: "mrr", headerName: "MRR", type: "number", valueFormatter: (v) => usd(v) },
      ]}
    />
  );
}

/* ================================================================= 4. EDITING */
function EditingDemo() {
  const [rows, setRows] = React.useState(() => makePeople(8));

  const handleRowUpdate = React.useCallback((updated) => {
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }, []);

  return (
    <Datatable
      rows={rows}
      onRowUpdate={handleRowUpdate}
      height={400}
      columns={[
        { field: "name", headerName: "Name", width: 180 },
        {
          field: "role", headerName: "Role", width: 130,
          editable: true, editType: "select", valueOptions: ROLE_OPTIONS,
        },
        {
          field: "status", headerName: "Status", width: 140,
          editable: true, editType: "select", valueOptions: STATUS_OPTIONS,
          renderCell: StatusBadge,
        },
        {
          field: "seats", headerName: "Seats", type: "number", width: 110,
          editable: true, editType: "number",
        },
        {
          field: "mrr", headerName: "MRR", type: "number", width: 120,
          editable: true, editType: "number", valueFormatter: (v) => usd(v),
        },
      ]}
    />
  );
}

/* ============================================================== 5. VIRTUALIZED */
// Notes of deliberately varied length so rows differ in height once the Note column wraps.
const NOTES = [
  "Primary account owner.",
  "Renewal next quarter — flagged for an upsell about additional seats and the analytics add-on, pending a budget sign-off from their finance team.",
  "Trial converted last month.",
  "Key stakeholder; prefers email over calls and owns the security review for their whole org.",
  "—",
  "Migrated off the legacy plan; watch for billing edge cases around mid-cycle proration and the grandfathered discount that carried over.",
];
function VirtualizedDemo() {
  const data = React.useMemo(() => makePeople(500).map((r, i) => ({ ...r, note: NOTES[i % NOTES.length] })), []);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <Text size="sm" tone="muted" style={{ margin: 0 }}>
        Pagination is off (<code>pageSize={0}</code>) and <code>virtualized</code> is on, so the grid
        windows the rows — only the handful near the viewport are in the DOM while you scroll all 500.
        The <strong>Note</strong> column wraps, so rows differ in height; windowing measures each row,
        so the scrollbar and spacing stay accurate (variable-height virtualization).
      </Text>
      <Datatable
        rows={data}
        pageSize={0}
        virtualized
        height={440}
        columns={[
          { field: "name", headerName: "Name", width: 200, renderCell: NameCell },
          { field: "role", headerName: "Role", width: 110 },
          { field: "status", headerName: "Status", width: 120, renderCell: StatusBadge },
          { field: "note", headerName: "Note", width: 300, wrapText: true },
          { field: "mrr", headerName: "MRR", type: "number", width: 110, valueFormatter: (v) => usd(v) },
        ]}
      />
    </div>
  );
}

/* ===================================================== 5b. CONTROLLED PAGING */
function ControlledPaginationDemo() {
  const data = React.useMemo(() => makePeople(48), []);
  const [page, setPage] = React.useState(0);
  const [size, setSize] = React.useState(10);
  const totalPages = Math.max(1, Math.ceil(data.length / size));
  const btn = { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", border: "var(--border-thin) solid var(--color-border)", borderRadius: "var(--radius-md)", background: "var(--color-surface)", color: "var(--color-text)", font: "inherit", cursor: "pointer" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <Text size="sm" tone="muted" style={{ margin: 0 }}>
        The grid's own pager and this external toolbar both drive the same <code>page</code>/<code>pageSize</code>
        state — <code>onPageChange</code> and <code>onPageSizeChange</code> keep them in sync.
      </Text>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <button type="button" style={{ ...btn, opacity: page === 0 ? 0.5 : 1 }} disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>‹ Prev</button>
        <Text size="sm" style={{ margin: 0 }}>Page <strong>{page + 1}</strong> / {totalPages}</Text>
        <button type="button" style={{ ...btn, opacity: page >= totalPages - 1 ? 0.5 : 1 }} disabled={page >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>Next ›</button>
        <span style={{ width: 1, height: 20, background: "var(--color-border)", margin: "0 6px" }} />
        {[10, 20].map((n) => (
          <button key={n} type="button" style={{ ...btn, borderColor: size === n ? "var(--color-primary)" : "var(--color-border)", color: size === n ? "var(--color-primary)" : "var(--color-text)" }} onClick={() => { setSize(n); setPage(0); }}>{n} / page</button>
        ))}
      </div>
      <Datatable
        rows={data}
        page={page}
        pageSize={size}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setSize(s); setPage(0); }}
        height={400}
        columns={[
          { field: "name", headerName: "Name", width: 220, renderCell: NameCell },
          { field: "role", headerName: "Role", width: 120 },
          { field: "status", headerName: "Status", width: 130, renderCell: StatusBadge },
          { field: "mrr", headerName: "MRR", type: "number", valueFormatter: (v) => usd(v) },
        ]}
      />
    </div>
  );
}

/* ==================================================== VIEW-STATE PERSISTENCE */
const STATE_DEMO_KEY = "twico-docs-datatable-state";
function StatePersistenceDemo() {
  const data = React.useMemo(() => makePeople(40), []);
  const [snapshot, setSnapshot] = React.useState(null);
  const btn = { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", border: "var(--border-thin) solid var(--color-border)", borderRadius: "var(--radius-md)", background: "var(--color-surface)", color: "var(--color-text)", font: "inherit", cursor: "pointer", alignSelf: "flex-start" };
  const clear = () => { try { window.localStorage.removeItem(STATE_DEMO_KEY); } catch { /* storage off */ } };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <Text size="sm" tone="muted" style={{ margin: 0 }}>
        Sort, filter, resize, reorder, hide, pin, or change the density — then reload the page. The grid
        restores exactly how you left it (saved to <code>localStorage</code> under <code>stateKey</code>).
        <code>onStateChange</code> reports the live snapshot below.
      </Text>
      <Datatable
        rows={data}
        stateKey={STATE_DEMO_KEY}
        onStateChange={setSnapshot}
        showDensity
        height={380}
        columns={[
          { field: "name", headerName: "Name", width: 220, renderCell: NameCell },
          { field: "role", headerName: "Role", width: 120 },
          { field: "department", headerName: "Department", width: 150 },
          { field: "status", headerName: "Status", width: 130, renderCell: StatusBadge },
          { field: "mrr", headerName: "MRR", type: "number", valueFormatter: (v) => usd(v) },
        ]}
      />
      <button type="button" style={btn} onClick={clear}>Clear saved layout (reload to see defaults)</button>
      {snapshot && (
        <pre style={{ margin: 0, maxHeight: 160, overflow: "auto", padding: "var(--space-3)", background: "var(--color-surface-sunken)", border: "var(--border-thin) solid var(--color-border)", borderRadius: "var(--radius-md)", font: "var(--font-mono, monospace)", fontSize: "var(--text-xs)", color: "var(--color-text)" }}>
          {JSON.stringify(snapshot, null, 2)}
        </pre>
      )}
    </div>
  );
}

/* ==================================================== TOOLBAR ACTIONS (#286) */
const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
);
function ToolbarActionsDemo() {
  const [rows, setRows] = React.useState(() => makePeople(6));
  const addRow = () => setRows((prev) => {
    const n = prev.length + 1;
    return [{ id: `new-${n}-${prev.length}`, name: `New Person ${n}`, role: "Viewer", status: "invited", mrr: 0 }, ...prev];
  });
  return (
    <Datatable
      rows={rows}
      rowKey={(r) => r.id}
      toolbarActions={<Button size="sm" variant="soft" leftIcon={<PlusIcon />} onClick={addRow}>Add row</Button>}
      height={360}
      columns={[
        { field: "name", headerName: "Name", width: 200, renderCell: NameCell },
        { field: "role", headerName: "Role", width: 120 },
        { field: "status", headerName: "Status", width: 130, renderCell: StatusBadge },
        { field: "mrr", headerName: "MRR", type: "number", valueFormatter: (v) => usd(v) },
      ]}
    />
  );
}

/* ======================================================= 6. REORDER + PINNING */
function ReorderPinningDemo() {
  const [rows, setRows] = React.useState(() => makePeople(12));

  const handleRowOrderChange = React.useCallback((keys) => {
    setRows((prev) => {
      const byKey = new Map(prev.map((r) => [r.id, r]));
      return keys.map((k) => byKey.get(k)).filter(Boolean);
    });
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <Text size="sm" tone="muted" style={{ margin: 0 }}>
        Drag a row by its handle to reorder, or grab it with Enter/Space and move with the Arrow
        keys; each row&rsquo;s ⋮ menu can pin it to the top or bottom.
      </Text>
      <Datatable
        rows={rows}
        rowReorder
        rowPinning
        onRowOrderChange={handleRowOrderChange}
        height={400}
        columns={[
          { field: "name", headerName: "Name", width: 200, renderCell: NameCell },
          { field: "role", headerName: "Role", width: 120 },
          { field: "department", headerName: "Department", width: 150 },
          { field: "mrr", headerName: "MRR", type: "number", width: 120, valueFormatter: (v) => usd(v) },
        ]}
      />
    </div>
  );
}

/* ============================================ 7. ACTIONS + BATCH + BATCH EDIT */
function ActionsBatchDemo() {
  const [rows, setRows] = React.useState(() => makePeople(10));
  return (
    <Datatable
      rows={rows}
      checkboxSelection
      height={400}
      // Inline edit persists single-cell changes; batch edit persists the popover.
      onRowUpdate={(updated) => setRows((d) => d.map((r) => (r.id === updated.id ? updated : r)))}
      onBatchUpdate={(changed) => setRows((d) => d.map((r) => changed.find((c) => c.id === r.id) || r))}
      // #492: the running total that the count cannot carry. The function form gets exactly what the
      // batch actions get, so nothing about the selection is mirrored into component state here.
      selectionSummary={(keys, sel) => usd(sel.reduce((n, r) => n + r.mrr, 0)) + " MRR"}
      batchActions={[
        { icon: <DownloadIcon />, label: "Export selected", onClick: (keys, rs, clear) => clear() },
        { icon: <MailIcon />, label: "Email", onClick: (keys, rs, clear) => clear() },
        { icon: <TrashIcon />, label: "Delete", danger: true, onClick: (keys, rs, clear) => { setRows((d) => d.filter((r) => !keys.includes(r.id))); clear(); } },
      ]}
      columns={[
        { field: "name", headerName: "Name", width: 190 },
        { field: "email", headerName: "Email", width: 210 },
        { field: "role", headerName: "Role", width: 120, editable: true, editType: "select", valueOptions: ROLE_OPTIONS },
        { field: "status", headerName: "Status", width: 130, editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge },
        {
          field: "actions", headerName: "Actions", type: "actions", width: 110,
          getActions: (row) => [
            { icon: <PencilIcon />, label: "View", onClick: () => {} },
            { icon: <MailIcon />, label: "Email", showInMenu: true, onClick: () => {} },
            { icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true, onClick: () => setRows((d) => d.filter((r) => r.id !== row.id)) },
          ],
        },
      ]}
    />
  );
}

/* ===================================================== 8. CUSTOM RENDERERS */
function CustomRenderersDemo() {
  const data = React.useMemo(() => makePeople(8), []);
  return (
    <Datatable
      rows={data}
      height={400}
      columns={[
        { field: "name", headerName: "Member", width: 240, renderCell: NameCell },
        { field: "status", headerName: "Status", width: 130, renderCell: StatusBadge },
        {
          field: "score", headerName: "Score", width: 200,
          renderCell: (v) => (
            <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
              <Progress
                value={v}
                tone={v >= 80 ? "success" : v >= 60 ? "primary" : "warning"}
                size="sm"
                style={{ flex: 1, minWidth: 80 }}
              />
              <span style={{ fontVariantNumeric: "tabular-nums", color: "var(--color-text-muted)" }}>{v}</span>
            </span>
          ),
        },
        { field: "mrr", headerName: "MRR", type: "number", width: 120, valueFormatter: (v) => usd(v) },
      ]}
    />
  );
}

/* ============================================================ 9. ALL PROPS */
// One Datatable wired to EVERY Datatable-specific prop (top-level + the full
// column / row-action / batch-action contracts). Mutually-exclusive props use
// their interactive "off" form with a comment pointing at the alternative, so the
// grid stays fully usable while still naming every prop in one place.
function DatatableAllProps() {
  const [rows, setRows] = React.useState(() =>
    makePeople(24).map((r, i) => ({ ...r, note: NOTES[i % NOTES.length] }))
  );

  // Persist a single inline edit (double-click an editable cell).
  const handleRowUpdate = React.useCallback((updated) => {
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  }, []);
  // Persist a batch edit (tick rows -> toolbar "Edit" button).
  const handleBatchUpdate = React.useCallback((changed) => {
    setRows((prev) => prev.map((r) => changed.find((c) => c.id === r.id) || r));
  }, []);
  // Controlled-rows callback: the full next array after any client-mode edit.
  const handleRowsChange = React.useCallback((next) => setRows(next), []);
  // Persist a drag/keyboard row reorder.
  const handleRowOrderChange = React.useCallback((keys) => {
    setRows((prev) => {
      const byKey = new Map(prev.map((r) => [r.id, r]));
      return keys.map((k) => byKey.get(k)).filter(Boolean);
    });
  }, []);

  return (
    <Datatable
      /* ---- data ---- */
      rows={rows}
      loading={false}                          // true => shimmering skeleton rows
      rowKey={(row) => row.id}                 // stable key per row (defaults to row.id ?? index)
      columns={[
        {
          field: "name", headerName: "Name", type: "string", width: 220,
          align: "left", sortable: true, filterable: true, hideable: false,
          pinnable: true, pinned: "left", resizable: true, groupable: true,
          disableColumnMenu: false, aggregation: "count",
          aggregationFormatter: (v) => `${v} people`,
          exportValue: (v, row) => `${v} <${row.email}>`,
          renderCell: NameCell,
        },
        {
          field: "role", headerName: "Role", width: 130,
          editable: true, editType: "select", valueOptions: ROLE_OPTIONS,
        },
        {
          field: "department", headerName: "Department", width: 150,
          editable: true, editType: "select", groupable: true,
          // object-form options ({ value, label }) are supported too
          valueOptions: DEPARTMENT_OPTIONS.map((d) => ({ value: d, label: d })),
        },
        {
          field: "status", headerName: "Status", width: 130,
          editable: true, editType: "select", valueOptions: STATUS_OPTIONS,
          renderCell: StatusBadge,
        },
        {
          field: "note", headerName: "Note", width: 240, wrapText: true,
          filterable: false, sortable: false,
        },
        {
          field: "seats", headerName: "Seats", type: "number", width: 110,
          align: "right", editable: true, editType: "number", aggregation: "sum",
        },
        {
          field: "mrr", headerName: "MRR", type: "number", width: 130,
          aggregation: "sum", valueFormatter: (v) => usd(v),
          aggregationFormatter: (v) => usd(v), exportValue: (v) => v,
        },
        {
          field: "salary", headerName: "Salary", type: "number", width: 140,
          editable: true, editType: "number", pinnable: true,
          // a function aggregation gets the column's values + the rows
          aggregation: (vals) => Math.round(vals.reduce((n, v) => n + v, 0) / vals.length),
          aggregationFormatter: (v) => usd(v), valueFormatter: (v) => usd(v),
        },
        {
          field: "actions", headerName: "Actions", type: "actions", width: 120,
          align: "right", pinned: "right", disableColumnMenu: true,
          getActions: (row) => [
            { icon: <PencilIcon />, label: "Edit", onClick: () => {} },
            { icon: <MailIcon />, label: "Email", showInMenu: true, onClick: () => {} },
            { icon: <DownloadIcon />, label: "Export", showInMenu: true, disabled: true, onClick: () => {} },
            { icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true,
              onClick: () => setRows((d) => d.filter((r) => r.id !== row.id)) },
          ],
        },
      ]}
      /* ---- selection + actions ---- */
      checkboxSelection                         // leading checkbox column
      rowNumbers                                // leading auto-numbered column
      batchActions={[
        { icon: <DownloadIcon />, label: "Export", onClick: (keys, rs, clear) => clear() },
        { icon: <MailIcon />, label: "Email", disabled: false, onClick: (keys, rs, clear) => clear() },
        { icon: <TrashIcon />, label: "Delete", danger: true,
          onClick: (keys, rs, clear) => { setRows((d) => d.filter((r) => !keys.includes(r.id))); clear(); } },
      ]}
      /* ---- editing (callbacks) ---- */
      editMode={false}                          // true makes every column editable by default
      onRowUpdate={handleRowUpdate}             // (updatedRow, originalRow, field) after a single cell edit
      onRowsChange={handleRowsChange}           // full next rows array after a client-mode edit
      onBatchUpdate={handleBatchUpdate}         // (changedRows, patch, selectedKeys, detail) after the batch editor applies
      /* ---- click selection (callbacks) ---- */
      selectionMode="cell"                      // "none" | "row" | "cell"
      onCellClick={(value, row, field) => {}}   // fires in "cell" mode
      onRowClick={(row, key) => {}}             // fires only when selectionMode="row"
      onActiveCellChange={(cell) => {}}         // ({ key, field } | null) when the active cell moves
      /* ---- row features ---- */
      rowGrouping={[]}                          // e.g. ["department"] to group rows by default
      rowPinning                                // adds "Pin to top/bottom" to each row's menu
      rowReorder                                // drag / keyboard reorder
      rowResize                                 // drag the row's bottom edge to resize
      onRowOrderChange={handleRowOrderChange}   // new array of row keys after a reorder
      /* ---- columns ---- */
      disableColumnReorder={false}              // true locks column order
      disableColumnResize={false}               // true locks column widths
      /* ---- density / layout ---- */
      density="comfortable"                     // "compact" | "standard" | "comfortable" (default "comfortable")
      showDensity                               // show the density toolbar button (off by default)
      height={420}                              // scroll-area max height in px
      /* ---- pagination ---- */
      pageSize={10}                             // 0 disables pagination
      pageSizeOptions={[5, 10, 25, 50]}
      showPageJumper                            // "Go to" jumper when > 5 pages
      /* ---- aggregation / pivot (toolbar buttons off by default) ---- */
      showAggregation                           // show Aggregation button + start totals row on
      showPivot                                 // show Pivot button (auto-shown when `pivot`/`pivotMode` set)
      pivot={{                                  // seeds the toolbar "Pivot" panel
        rows: ["department"], columns: ["role"],
        values: [{ field: "mrr", agg: "sum", label: "MRR", valueFormatter: (v) => usd(v) }],
      }}
      pivotMode={false}                         // true starts in pivot view
      /* ---- virtualization (active only when pageSize=0 + no grouping) ---- */
      virtualized={false}                       // true windows large datasets
      overscan={8}                              // extra rows above/below the window
      rowHeight={44}                            // estimate for not-yet-measured rows
      /* ---- export (off by default) ---- */
      showExport                                // show Export split button (CSV + format menu)
      exportFilename="members"                  // file name (no extension)
      /* ---- server mode (inert here — shown for completeness) ---- */
      serverMode={false}                        // true => onServerChange drives sort/filter/page
      rowCount={rows.length}                    // total server rows (required in server mode)
      onServerChange={(query) => {}}            // (debounced) fires when the query changes in server mode
      aggregationValues={null}                  // server-precomputed footer totals in server mode
      /* ---- a11y ---- */
      ariaLabel="Team members"                  // role="grid" label
    />
  );
}

// #345: per-cell cellStyle — tint the WHOLE cell (padding included, pinned cells too) from the value/row,
// no :has() and no stylesheet. Under/over-budget cells get a success/danger wash.
const BUDGET_ROWS = [
  { id: 1, dept: "Engineering", budget: 120000, actual: 134000 },
  { id: 2, dept: "Design", budget: 60000, actual: 52000 },
  { id: 3, dept: "Sales", budget: 90000, actual: 90000 },
  { id: 4, dept: "Support", budget: 45000, actual: 61000 },
].map((r) => ({ ...r, variance: r.actual - r.budget }));
// Composite over --color-surface (opaque), not transparent — so the tint stays safe even on a pinned column
// (a translucent background on a sticky cell would let scrolled-under cells bleed through).
const varianceTint = (v) =>
  v === 0 ? undefined : { background: `color-mix(in srgb, var(--color-${v > 0 ? "danger" : "success"}) 14%, var(--color-surface))`, fontWeight: 600 };
function CellHighlightDemo() {
  const columns = [
    { field: "dept", headerName: "Department", width: 170, pinned: "left" },
    { field: "budget", headerName: "Budget", type: "number", width: 150, valueFormatter: usd },
    { field: "actual", headerName: "Actual", type: "number", width: 150, valueFormatter: usd,
      cellStyle: (v, row) => varianceTint(row.variance) },
    { field: "variance", headerName: "Variance", type: "number", width: 150,
      valueFormatter: (v) => (v > 0 ? "+" : "") + usd(v), cellStyle: (v) => varianceTint(v) },
  ];
  return <Datatable columns={columns} rows={BUDGET_ROWS} rowKey={(r) => r.id} pageSize={0} />;
}

// #481: row-level getRowStyle / getRowClassName — the row-level counterpart to a column's cellStyle.
// Without them, tinting a row by its own state meant assigning cellStyle to EVERY column.
const SHIPMENT_ROWS = [
  { id: "SH-1041", ref: "Consignment 1041", carrier: "Northwind Freight", eta: "Tue 14:00", value: 18400, state: "delivered" },
  { id: "SH-1042", ref: "Consignment 1042", carrier: "Harbour Line", eta: "Wed 09:30", value: 6250, state: "on track" },
  { id: "SH-1043", ref: "Consignment 1043", carrier: "Northwind Freight", eta: "overdue 2d", value: 31200, state: "overdue" },
  { id: "SH-1044", ref: "Consignment 1044", carrier: "Alpine Cargo", eta: "Thu 16:45", value: 980, state: "on track" },
  { id: "SH-1045", ref: "Consignment 1045", carrier: "Harbour Line", eta: "today 23:50", value: 14750, state: "at risk" },
];
const SHIPMENT_TONE = { overdue: "danger", "at risk": "warning", delivered: "success" };
// Composite over --color-surface (opaque) for the same reason a pinned cellStyle must: the tint reaches
// the CELLS through the --twc-dt-row-bg custom property, and a sticky cell scrolls over other rows — a
// translucent background there would let them bleed through.
const shipmentRowTint = (row) => {
  const tone = SHIPMENT_TONE[row.state];
  return tone ? { background: `color-mix(in srgb, var(--color-${tone}) 12%, var(--color-surface))` } : undefined;
};
function RowTintDemo() {
  const columns = [
    { field: "ref", headerName: "Shipment", width: 180, pinned: "left" },
    { field: "carrier", headerName: "Carrier", width: 180 },
    { field: "eta", headerName: "ETA", width: 140 },
    { field: "value", headerName: "Value", type: "number", width: 130, valueFormatter: usd },
    { field: "state", headerName: "State", width: 130,
      renderCell: (v) => <Badge variant="soft" size="sm" tone={SHIPMENT_TONE[v] || "neutral"}>{v}</Badge> },
  ];
  return (
    <Datatable columns={columns} rows={SHIPMENT_ROWS} rowKey={(r) => r.id} pageSize={0}
      checkboxSelection getRowStyle={shipmentRowTint} />
  );
}

// Alignment: horizontal is a column property (align, already there); vertical has three levels and
// only shows up once rows vary in height - here the Notes column wraps, so the rows are tall.
const ALIGN_ROWS = [
  { id: 1, ref: "A-1001", notes: "Short note.", status: "open", amount: 1200 },
  { id: 2, ref: "A-1002", notes: "A much longer note that wraps onto several lines, which is what makes the row tall enough for vertical alignment to be visible at all.", status: "blocked", amount: 450 },
  { id: 3, ref: "A-1003", notes: "Two lines worth of text, enough to grow the row a little.", status: "open", amount: 8900 },
];
function AlignmentDemo() {
  const columns = [
    { field: "ref", headerName: "Ref", width: 110 },
    { field: "notes", headerName: "Notes", width: 320, wrapText: true },
    { field: "status", headerName: "Status", width: 120, align: "center",
      renderCell: (v) => <Badge variant="soft" size="sm" tone={v === "blocked" ? "danger" : "success"}>{v}</Badge> },
    { field: "amount", headerName: "Amount", type: "number", width: 130, valueFormatter: usd },
  ];
  return (
    <Datatable columns={columns} rows={ALIGN_ROWS} rowKey={(r) => r.id} pageSize={0}
      verticalAlign="top" />
  );
}

// #350: expandable/collapsible rows — renderRowDetail(row) returns the panel shown beneath an expanded row.
const DETAIL_PEOPLE = makePeople(6);
function RowDetailDemo() {
  const columns = [
    { field: "name", headerName: "Name", width: 200 },
    { field: "role", headerName: "Role", width: 130, renderCell: (v) => <Badge variant="soft" size="sm" tone="neutral">{v}</Badge> },
    { field: "department", headerName: "Department", width: 160 },
    { field: "seats", headerName: "Seats", type: "number", width: 110 },
  ];
  const field = (label, value) => (
    <div><Text size="sm" tone="muted">{label}</Text><Text size="sm">{value}</Text></div>
  );
  return (
    <Datatable
      columns={columns}
      rows={DETAIL_PEOPLE}
      rowKey={(r) => r.id}
      pageSize={0}
      renderRowDetail={(row) => (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
          {field("Email", row.email)}
          {field("Country", row.country)}
          {field("Status", row.status)}
          {field("Start date", row.startDate)}
        </div>
      )}
    />
  );
}

// #359: client-mode lazy row-tree — a parent row expands to reveal CHILD rows in the SAME columns (real grid
// rows, not a detail panel). Here a product category expands to its products (all data is fictional).
const TREE_ROWS = [
  { id: "cat-audio", name: "Audio", type: "Category", status: "" },
  { id: "cat-lighting", name: "Lighting", type: "Category", status: "" },
  { id: "item-solo", name: "Standalone Widget", type: "Item", status: "In stock" }, // a leaf (no children → no chevron)
];
const CHILD_ITEMS = {
  "cat-audio": [
    { id: "audio-1", name: "Aurora Speaker", type: "Item", status: "In stock" },
    { id: "audio-2", name: "Echo Microphone", type: "Item", status: "Backorder" },
    { id: "audio-3", name: "Pulse Headphones", type: "Item", status: "In stock" },
  ],
  "cat-lighting": [
    { id: "light-1", name: "Nimbus Lamp", type: "Item", status: "In stock" },
    { id: "light-2", name: "Halo Sconce", type: "Item", status: "Low stock" },
  ],
};
function RowTreeDemo() {
  const columns = [
    { field: "name", headerName: "Name", width: 220 },
    { field: "type", headerName: "Type", width: 140 },
    { field: "status", headerName: "Status", width: 140 },
  ];
  return (
    <Datatable
      columns={columns}
      rows={TREE_ROWS}
      rowKey={(r) => r.id}
      pageSize={0}
      getRowCanExpand={(r) => !!CHILD_ITEMS[r.id]}
      getSubRows={(r) => CHILD_ITEMS[r.id] || []}
    />
  );
}

/* ================================================================= variations */
const variations = [
  {
    title: "Server-side data — sort, filter, page, edit & batch update",
    description:
      "The same Datatable in server mode against a simulated 300-row backend. Reads round-trip through onServerChange (sort, the per-column filter panel, quick search, paging, and the totals footer). So do ALL the writes: inline-edit a cell (onRowUpdate), batch-update a column across selected rows (onBatchUpdate), batch-delete selected rows, or delete a single row from its ⋮ menu — each one mutates the backend and re-fetches the current page, with a skeleton while in flight and stale responses dropped. One contract to know: pageSize={0} turns pagination off and the query then reports pageSize: 0, meaning NO LIMIT — not LIMIT 0. runDatatableQuery already reads it that way; a hand-written adapter wants const limit = query.pageSize || undefined.",
    code: `import { Datatable, runDatatableQuery } from "twico-ui";

const DB = makePeople(300); // your data (or a REST / GraphQL endpoint)

const columns = [
  { field: "name", headerName: "Name", renderCell: NameCell },
  // editable columns work in server mode too (double-click + batch Edit button)
  { field: "role", headerName: "Role", editable: true, editType: "select", valueOptions: ["Admin", "Editor", "Viewer"] },
  { field: "department", headerName: "Department", editable: true, editType: "select", valueOptions: DEPARTMENT_OPTIONS },
  { field: "status", headerName: "Status", editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge },
  { field: "seats", headerName: "Seats", type: "number", editable: true, aggregation: "sum" },
  { field: "mrr", headerName: "MRR", type: "number", aggregation: "sum", valueFormatter: usd },
  { field: "salary", headerName: "Salary", type: "number", editable: true, aggregation: "avg", valueFormatter: usd },
];

// Your backend. runDatatableQuery applies the grid's own filter/sort/search/paging
// to an array; swap it for a fetch(). You add app-specific totals for the footer.
function load(q) {
  const { rows, total, filtered } = runDatatableQuery(DB, q, { columns });
  const sum = (k) => filtered.reduce((n, r) => n + r[k], 0);
  const agg = {
    salary: { sum: sum("salary"), avg: total ? Math.round(sum("salary") / total) : 0 },
    mrr: { sum: sum("mrr") },
    seats: { sum: sum("seats") },
  };
  return { rows, total, agg, loading: false };
}

function ServerSideDemo() {
  const lastQuery = useRef({ page: 0, pageSize: 10, sort: null, filters: [], quickFilter: "" });
  const [state, setState] = useState(() => load(lastQuery.current));

  // Re-fetch a page. onServerChange fires (debounced) on sort/filter/search/page;
  // the write handlers below call it again after mutating the backend.
  const fetchPage = (q) => {
    lastQuery.current = q;
    setState((s) => ({ ...s, loading: true }));
    setTimeout(() => setState(load(q)), 350); // <- replace with your fetch(q)
  };

  // Delete one row on the server, then re-fetch.
  const deleteRow = (id) => {
    const i = DB.findIndex((r) => r.id === id);
    if (i >= 0) DB.splice(i, 1);
    fetchPage(lastQuery.current);
  };

  return (
    <Datatable
      serverMode
      // data columns + a per-row actions column (single-row delete = a server write)
      columns={[
        ...columns,
        {
          field: "actions", headerName: "Actions", type: "actions", width: 96,
          getActions: (row) => [
            { icon: <MailIcon />, label: "Email", onClick: () => {} },
            { icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true, onClick: () => deleteRow(row.id) },
          ],
        },
      ]}
      rows={state.rows}
      rowCount={state.total}
      loading={state.loading}
      onServerChange={fetchPage}
      // persist a single inline edit on the server, then re-fetch
      onRowUpdate={(updated) => {
        const i = DB.findIndex((r) => r.id === updated.id);
        if (i >= 0) DB[i] = updated;
        fetchPage(lastQuery.current);
      }}
      // batch edit: write the chosen column across every selected row, then re-fetch
      onBatchUpdate={(changed) => {
        changed.forEach((c) => { const i = DB.findIndex((r) => r.id === c.id); if (i >= 0) DB[i] = c; });
        fetchPage(lastQuery.current);
      }}
      checkboxSelection
      batchActions={[
        { label: "Delete", danger: true, onClick: (keys, rows, clear) => {
          keys.forEach((k) => { const i = DB.findIndex((r) => r.id === k); if (i >= 0) DB.splice(i, 1); });
          clear();
          fetchPage(lastQuery.current);
        } },
      ]}
      aggregationValues={state.agg}
      showAggregation
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
    />
  );
}`,
    render: () => <ServerSideDemo />,
  },
  {
    title: "Row grouping with subtotals",
    description:
      "Group rows by department; number columns aggregate so each collapsible group shows its own subtotals and the footer shows the grand total.",
    code: `<Datatable
  rows={makePeople(36)}
  rowGrouping={["department"]}
  showAggregation
  columns={[
    { field: "department", headerName: "Department" },
    { field: "name", headerName: "Name", aggregation: "count" },
    { field: "role", headerName: "Role" },
    { field: "status", headerName: "Status", renderCell: StatusBadge },
    { field: "seats", headerName: "Seats", type: "number", aggregation: "sum" },
    { field: "mrr", headerName: "MRR", type: "number", aggregation: "sum", valueFormatter: usd },
    { field: "salary", headerName: "Salary", type: "number", aggregation: "avg", valueFormatter: usd },
  ]}
/>`,
    render: () => <GroupingDemo />,
  },
  {
    title: "Pivot table",
    description:
      "Turn the grid into a pivot: department down the rows, role across the columns, and summed MRR in the cells.",
    code: `<Datatable
  rows={makePeople(48)}
  pivotMode
  pivot={{
    rows: ["department"],
    columns: ["role"],
    values: [{ field: "mrr", agg: "sum", label: "MRR", valueFormatter: usd }],
  }}
  columns={[
    { field: "department", headerName: "Department" },
    { field: "role", headerName: "Role" },
    { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
  ]}
/>`,
    render: () => <PivotDemo />,
  },
  {
    title: "Inline editing",
    description:
      "Double-click an editable cell: role/status open a select editor, seats/mrr open number editors, and onRowUpdate persists the committed value to local state.",
    code: `function EditingDemo() {
  const [rows, setRows] = React.useState(() => makePeople(8));
  return (
    <Datatable
      rows={rows}
      onRowUpdate={(updated) =>
        setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
      }
      columns={[
        { field: "name", headerName: "Name" },
        { field: "role", headerName: "Role", editable: true, editType: "select", valueOptions: ["Admin", "Editor", "Viewer"] },
        { field: "status", headerName: "Status", editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge },
        { field: "seats", headerName: "Seats", type: "number", editable: true, editType: "number" },
        { field: "mrr", headerName: "MRR", type: "number", editable: true, editType: "number", valueFormatter: usd },
      ]}
    />
  );
}`,
    render: () => <EditingDemo />,
  },
  {
    title: "Virtualized large dataset (variable row heights)",
    description:
      "With pagination off and virtualization on, the grid windows ~500 rows so only the visible slice is in the DOM. The wrapped Note column makes rows differ in height — windowing measures each rendered row and caches it by key, so the scrollbar and row spacing stay accurate even with mixed heights.",
    code: `<Datatable
  rows={bigRows}           // 500 rows, each with a variable-length note
  pageSize={0}             // pagination off -> one long scroll body
  virtualized              // render only rows near the viewport
  height={440}
  columns={[
    { field: "name", headerName: "Name", renderCell: NameCell },
    { field: "role", headerName: "Role" },
    { field: "status", headerName: "Status", renderCell: StatusBadge },
    // wrapText -> some rows are taller; virtualization measures + caches each height
    { field: "note", headerName: "Note", width: 300, wrapText: true },
    { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
  ]}
/>`,
    render: () => <VirtualizedDemo />,
  },
  {
    title: "Row reorder + pinning",
    description:
      "Drag rows to reorder (or grab with Enter/Space and move with the Arrow keys), pin rows to the top/bottom from each row's menu, and persist the new order via onRowOrderChange.",
    code: `function ReorderPinningDemo() {
  const [rows, setRows] = React.useState(() => makePeople(12));
  return (
    <Datatable
      rows={rows}
      rowReorder
      rowPinning
      onRowOrderChange={(keys) =>
        setRows((prev) => {
          const byKey = new Map(prev.map((r) => [r.id, r]));
          return keys.map((k) => byKey.get(k)).filter(Boolean);
        })
      }
      columns={[
        { field: "name", headerName: "Name", renderCell: NameCell },
        { field: "role", headerName: "Role" },
        { field: "department", headerName: "Department" },
        { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
      ]}
    />
  );
}`,
    render: () => <ReorderPinningDemo />,
  },
  {
    title: "Actions column, batch actions & batch edit",
    description:
      "Three selection patterns at once. A per-row actions column adds inline icon buttons plus an overflow (⋮) menu (showInMenu). Ticking rows swaps the toolbar for your batchActions (export / email / delete). And because some columns are editable, the grid adds a built-in Edit button to that toolbar — pick a column and a value to write it across every selected row in one go (onBatchUpdate); double-clicking a single cell edits just that one (onRowUpdate). selectionSummary adds the number the count cannot carry — here a running MRR total beside \"N selected\" — for batches bounded by size, cost or duration rather than by item count.",
    code: `function Example() {
  const [rows, setRows] = useState(() => makePeople(10));

  return (
    <Datatable
      rows={rows}
      checkboxSelection
      // batch edit -> "changed" is every selected row with the chosen column(s) overwritten
      onBatchUpdate={(changed) =>
        setRows((d) => d.map((r) => changed.find((c) => c.id === r.id) || r))
      }
      // single-cell inline edit (double-click an editable cell)
      onRowUpdate={(updated) =>
        setRows((d) => d.map((r) => (r.id === updated.id ? updated : r)))
      }
      // #492: the number the count cannot carry, beside it in the SELECTION toolbar. Gets exactly
      // what batchActions get, so no part of the selection is mirrored into your own state.
      // Pairs with disabledReason: this is the running total BEFORE a cap refuses the batch.
      selectionSummary={(keys, sel) => usd(sel.reduce((n, r) => n + r.mrr, 0)) + " MRR"}
      // actions shown in the toolbar while >=1 row is selected
      batchActions={[
        { icon: <DownloadIcon />, label: "Export selected", onClick: (keys, rs, clear) => clear() },
        { icon: <MailIcon />, label: "Email", onClick: (keys, rs, clear) => clear() },
        { icon: <TrashIcon />, label: "Delete", danger: true,
          onClick: (keys, rs, clear) => { setRows((d) => d.filter((r) => !keys.includes(r.id))); clear(); } },
      ]}
      columns={[
        { field: "name", headerName: "Name" },
        { field: "email", headerName: "Email" },
        // editable columns -> double-click to edit AND enable the batch Edit button
        { field: "role", headerName: "Role", editable: true, editType: "select", valueOptions: ROLE_OPTIONS },
        { field: "status", headerName: "Status", editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge },
        {
          // per-row actions: inline buttons + an overflow menu (showInMenu)
          field: "actions", headerName: "Actions", type: "actions", width: 110,
          getActions: (row) => [
            { icon: <PencilIcon />, label: "View", onClick: () => {} },
            { icon: <MailIcon />, label: "Email", showInMenu: true, onClick: () => {} },
            { icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true,
              onClick: () => setRows((d) => d.filter((r) => r.id !== row.id)) },
          ],
        },
      ]}
    />
  );
}`,
    render: () => <ActionsBatchDemo />,
  },
  {
    title: "Custom cell renderers",
    description:
      "renderCell draws an avatar + name, a status Badge, and a score as a colored Progress bar.",
    code: `<Datatable
  rows={makePeople(8)}
  columns={[
    { field: "name", headerName: "Member", renderCell: NameCell },
    { field: "status", headerName: "Status", renderCell: StatusBadge },
    {
      field: "score", headerName: "Score", width: 200,
      renderCell: (v) => (
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Progress value={v} tone={v >= 80 ? "success" : v >= 60 ? "primary" : "warning"} size="sm" style={{ flex: 1 }} />
          <span>{v}</span>
        </span>
      ),
    },
    { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
  ]}
/>`,
    render: () => <CustomRenderersDemo />,
  },
  {
    title: "Controlled pagination",
    description:
      "Drive page + page size from your own state. Pass page (0-based) with onPageChange, and onPageSizeChange to control pageSize too — an external toolbar and the grid's built-in pager stay in sync.",
    code: `function ControlledPagination() {
  const [page, setPage] = React.useState(0);
  const [size, setSize] = React.useState(10);
  return (
    <>
      <button onClick={() => setPage((p) => p - 1)}>Prev</button>
      <button onClick={() => setPage((p) => p + 1)}>Next</button>
      <Datatable
        rows={rows}
        columns={columns}
        page={page}                                 // controlled (0-based)
        pageSize={size}                             // controlled (onPageSizeChange set)
        onPageChange={setPage}                      // required to control page
        onPageSizeChange={(s) => { setSize(s); setPage(0); }}
      />
    </>
  );
}`,
    render: () => <ControlledPaginationDemo />,
  },
  {
    title: "View-state persistence",
    description:
      "Remember the user's setup across reloads. stateKey saves the full view state (filters, sort, quick-search, page, page size, column order/widths/visibility/pinning, density) to localStorage and restores it on mount; initialState seeds it the first time; onStateChange(state) reports the complete DatatableState so you can persist it yourself (URL, server). SSR-safe — storage is read in a mount effect, and unknown columns in a saved snapshot are dropped.",
    code: `function PersistentGrid() {
  const [snapshot, setSnapshot] = React.useState(null);
  return (
    <Datatable
      rows={rows}
      columns={columns}
      stateKey="users-grid"                        // ← localStorage key; restore on mount
      initialState={{ density: "compact" }}        // seed used only if nothing is stored yet
      onStateChange={setSnapshot}                   // full DatatableState on every change
      showDensity
    />
  );
  // Sort / filter / resize / reorder / hide / pin / change density, then reload —
  // the grid comes back exactly as the user left it.
}`,
    render: () => <StatePersistenceDemo />,
  },
  {
    title: "Toolbar actions slot",
    description:
      "toolbarActions injects a custom node into a leading slot of the toolbar (before the built-in Columns/Filters cluster) — e.g. an \"Add row\" button or bulk actions — mirroring CardGrid's toolbar prop, so no internal-class or absolute-position hacks are needed.",
    code: `<Datatable
  rows={rows}
  columns={columns}
  toolbarActions={
    <Button size="sm" variant="soft" leftIcon={<PlusIcon />} onClick={addRow}>
      Add row
    </Button>
  }
/>`,
    render: () => <ToolbarActionsDemo />,
  },
  {
    title: "Combined columns",
    description:
      "Merge several columns' data into one column with `combine`. Twico derives the value so sort, filter, quick-search, and export all operate on the combined text, and the cell reuses each source column's formatter. Here \"Member\" stacks name + email + country on their own lines, and \"Plan\" inlines role · department. Use the array shorthand (`combine: [\"role\", \"department\"]`) or the object form for `layout` / `separator` / `labels`.",
    code: `const rows = makePeople(6);

<Datatable
  rowKey={(r) => r.id}
  rows={rows}
  columns={[
    // one column, several fields — each on its own line
    { field: "member", headerName: "Member", width: 260,
      combine: { fields: ["name", "email", "country"], layout: "stack" } },
    // inline shorthand — joined with the default " · " separator
    { field: "plan", headerName: "Plan", combine: ["role", "department"] },
    { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd, aggregation: "sum" },
  ]}
/>`,
    render: () => {
      const rows = makePeople(6);
      return (
        <Datatable
          rowKey={(r) => r.id}
          rows={rows}
          columns={[
            { field: "member", headerName: "Member", width: 260, combine: { fields: ["name", "email", "country"], layout: "stack" } },
            { field: "plan", headerName: "Plan", combine: ["role", "department"] },
            { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd, aggregation: "sum" },
          ]}
        />
      );
    },
  },
  {
    title: "User-built combined columns",
    description:
      "Set `columnCombining` to let end-users build combined columns themselves — open any column's ⋮ menu and choose \"Combine columns…\" to fold other columns into it (inline or stacked, with optional labels); the merged columns hide and \"Uncombine\" restores them. This demo sets `stateKey`, so your combines persist across a page refresh — combine a few columns, then reload and they're still there.",
    code: `<Datatable
  rowKey={(r) => r.id}
  rows={makePeople(8)}
  columnCombining              // adds "Combine columns…" to every column's ⋮ menu
  stateKey="twico-docs-combine-demo"  // persists each user's combines (survives refresh)
  columns={[
    { field: "name", headerName: "Name" },
    { field: "email", headerName: "Email" },
    { field: "country", headerName: "Country" },
    { field: "role", headerName: "Role" },
    { field: "department", headerName: "Department" },
    { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
  ]}
/>`,
    render: () => (
      <Datatable
        rowKey={(r) => r.id}
        rows={makePeople(8)}
        columnCombining
        stateKey="twico-docs-combine-demo"
        columns={[
          { field: "name", headerName: "Name" },
          { field: "email", headerName: "Email" },
          { field: "country", headerName: "Country" },
          { field: "role", headerName: "Role" },
          { field: "department", headerName: "Department" },
          { field: "mrr", headerName: "MRR", type: "number", valueFormatter: usd },
        ]}
      />
    ),
  },
  {
    title: "All props",
    description:
      "Every Datatable-specific prop in one grid — the top-level props plus the full column, row-action, and batch-action contracts. Mutually-exclusive props are shown in their interactive form with a comment pointing at the alternative (serverMode/pivotMode/virtualized are off so client paging, selection, inline + batch editing, row reorder/pin/resize, grouping, aggregation, and CSV/Excel export all stay live). The server-mode props (rowCount, onServerChange, aggregationValues) and the pivot model are passed for completeness — they take effect once serverMode/pivotMode are on.",
    code: `function DatatableAllProps() {
  const [rows, setRows] = React.useState(() =>
    makePeople(24).map((r, i) => ({ ...r, note: NOTES[i % NOTES.length] }))
  );

  return (
    <Datatable
      /* ---- data ---- */
      rows={rows}
      loading={false}                          // true => shimmering skeleton rows
      rowKey={(row) => row.id}                 // stable key per row (defaults to row.id ?? index)
      columns={[
        {
          field: "name", headerName: "Name", type: "string", width: 220,
          align: "left", sortable: true, filterable: true, hideable: false,
          pinnable: true, pinned: "left", resizable: true, groupable: true,
          disableColumnMenu: false, aggregation: "count",
          aggregationFormatter: (v) => \`\${v} people\`,
          exportValue: (v, row) => \`\${v} <\${row.email}>\`,
          renderCell: NameCell,
        },
        { field: "role", headerName: "Role", width: 130, editable: true, editType: "select", valueOptions: ["Admin", "Editor", "Viewer"] },
        // object-form options ({ value, label }) are supported too
        { field: "department", headerName: "Department", width: 150, editable: true, editType: "select", groupable: true,
          valueOptions: DEPARTMENT_OPTIONS.map((d) => ({ value: d, label: d })) },
        { field: "status", headerName: "Status", width: 130, editable: true, editType: "select", valueOptions: STATUS_OPTIONS, renderCell: StatusBadge },
        { field: "note", headerName: "Note", width: 240, wrapText: true, filterable: false, sortable: false },
        { field: "seats", headerName: "Seats", type: "number", width: 110, align: "right", editable: true, editType: "number", aggregation: "sum" },
        { field: "mrr", headerName: "MRR", type: "number", width: 130, aggregation: "sum", valueFormatter: usd, aggregationFormatter: usd, exportValue: (v) => v },
        // a function aggregation gets the column's values + the rows
        { field: "salary", headerName: "Salary", type: "number", width: 140, editable: true, editType: "number", pinnable: true,
          aggregation: (vals) => Math.round(vals.reduce((n, v) => n + v, 0) / vals.length),
          aggregationFormatter: usd, valueFormatter: usd },
        {
          field: "actions", headerName: "Actions", type: "actions", width: 120,
          align: "right", pinned: "right", disableColumnMenu: true,
          getActions: (row) => [
            { icon: <PencilIcon />, label: "Edit", onClick: () => {} },
            { icon: <MailIcon />, label: "Email", showInMenu: true, onClick: () => {} },
            { icon: <DownloadIcon />, label: "Export", showInMenu: true, disabled: true, onClick: () => {} },
            { icon: <TrashIcon />, label: "Delete", showInMenu: true, danger: true,
              onClick: () => setRows((d) => d.filter((r) => r.id !== row.id)) },
          ],
        },
      ]}
      /* ---- selection + actions ---- */
      checkboxSelection                         // leading checkbox column
      rowNumbers                                // leading auto-numbered column
      batchActions={[
        { icon: <DownloadIcon />, label: "Export", onClick: (keys, rs, clear) => clear() },
        { icon: <MailIcon />, label: "Email", disabled: false, onClick: (keys, rs, clear) => clear() },
        { icon: <TrashIcon />, label: "Delete", danger: true,
          onClick: (keys, rs, clear) => { setRows((d) => d.filter((r) => !keys.includes(r.id))); clear(); } },
      ]}
      /* ---- editing (callbacks) ---- */
      editMode={false}                          // true makes every column editable by default
      onRowUpdate={(updated) => setRows((p) => p.map((r) => (r.id === updated.id ? updated : r)))}  // (updatedRow, originalRow, field)
      onRowsChange={(next) => setRows(next)}     // full next rows array after a client-mode edit
      onBatchUpdate={(changed) => setRows((p) => p.map((r) => changed.find((c) => c.id === r.id) || r))}  // (changedRows, patch, selectedKeys, detail)
      /* ---- click selection (callbacks) ---- */
      selectionMode="cell"                      // "none" | "row" | "cell"
      onCellClick={(value, row, field) => {}}   // fires in "cell" mode
      onRowClick={(row, key) => {}}             // fires only when selectionMode="row"
      onActiveCellChange={(cell) => {}}         // ({ key, field } | null) when the active cell moves
      /* ---- row features ---- */
      rowGrouping={[]}                          // e.g. ["department"] to group rows by default
      rowPinning                                // adds "Pin to top/bottom" to each row's menu
      rowReorder                                // drag / keyboard reorder
      rowResize                                 // drag the row's bottom edge to resize
      onRowOrderChange={(keys) => setRows((p) => {  // new array of row keys after a reorder
        const byKey = new Map(p.map((r) => [r.id, r]));
        return keys.map((k) => byKey.get(k)).filter(Boolean);
      })}
      /* ---- columns ---- */
      disableColumnReorder={false}              // true locks column order
      disableColumnResize={false}               // true locks column widths
      /* ---- density / layout ---- */
      density="comfortable"                     // "compact" | "standard" | "comfortable" (default "comfortable")
      showDensity                               // show the density toolbar button (off by default)
      height={420}                              // scroll-area max height in px
      /* ---- pagination ---- */
      pageSize={10}                             // 0 disables pagination
      pageSizeOptions={[5, 10, 25, 50]}
      showPageJumper                            // "Go to" jumper when > 5 pages
      /* ---- aggregation / pivot (toolbar buttons off by default) ---- */
      showAggregation                           // show Aggregation button + start totals row on
      showPivot                                 // show Pivot button (auto-shown when pivot/pivotMode set)
      pivot={{                                  // seeds the toolbar "Pivot" panel
        rows: ["department"], columns: ["role"],
        values: [{ field: "mrr", agg: "sum", label: "MRR", valueFormatter: usd }],
      }}
      pivotMode={false}                         // true starts in pivot view
      /* ---- virtualization (active only when pageSize=0 + no grouping) ---- */
      virtualized={false}                       // true windows large datasets
      overscan={8}                              // extra rows above/below the window
      rowHeight={44}                            // estimate for not-yet-measured rows
      /* ---- export (off by default) ---- */
      showExport                                // show Export split button (CSV + format menu)
      exportFilename="members"                  // file name (no extension)
      /* ---- server mode (inert here — shown for completeness) ---- */
      serverMode={false}                        // true => onServerChange drives sort/filter/page
      rowCount={rows.length}                    // total server rows (required in server mode)
      onServerChange={(query) => {}}            // (debounced) fires when the query changes in server mode
      aggregationValues={null}                  // server-precomputed footer totals in server mode
      /* ---- a11y ---- */
      ariaLabel="Team members"                  // role="grid" label
    />
  );
}`,
    render: () => <DatatableAllProps />,
  },
  {
    title: "Per-cell tint — cellStyle / cellClassName",
    description:
      "Colour the WHOLE cell (padding included, pinned cells too) from the value/row via a column's cellStyle (inline, always wins over hover/selection) or cellClassName (your own class) — no :has() and no coupling to the internal cell class.",
    code: `// Tint the whole .twc-dt__td from the value/row — no :has(), no stylesheet.
// cellStyle(value, row) => React.CSSProperties | undefined   (inline — always wins)
// cellClassName(value, row) => string | undefined            (your class — CSS specificity applies)
// On a PINNED column the background must be OPAQUE (composite over --color-surface, not transparent),
// else scrolled-under cells bleed through the sticky cell. cellStyle also overrides the hover/selection
// backgrounds on that cell — use cellClassName if you need those cues to stay visible.
const tint = (v) =>
  v === 0 ? undefined : { background: \`color-mix(in srgb, var(--color-\${v > 0 ? "danger" : "success"}) 14%, var(--color-surface))\`, fontWeight: 600 };

const columns = [
  { field: "dept", headerName: "Department", pinned: "left" },
  { field: "budget", headerName: "Budget", type: "number", valueFormatter: usd },
  {
    field: "actual", headerName: "Actual", type: "number", valueFormatter: usd,
    cellStyle: (value, row) => tint(row.variance),   // over budget → red wash, under → green
  },
  {
    field: "variance", headerName: "Variance", type: "number",
    valueFormatter: (v) => (v > 0 ? "+" : "") + usd(v),
    cellStyle: (value) => tint(value),
    // or, class-based: cellClassName: (value) => (value > 0 ? "over-budget" : undefined),
  },
];

<Datatable columns={columns} rows={rows} rowKey={(r) => r.id} pageSize={0} />`,
    render: () => <CellHighlightDemo />,
  },
  {
    title: "Alignment — horizontal per column, vertical at three levels",
    description:
      "Horizontal alignment is a column property: align (\"left\" | \"center\" | \"right\"), with headerAlign when the header should differ; number and actions columns default to right. Vertical alignment is its transpose — where content sits down the row's height — and only becomes visible once rows vary in height, as they do here because Notes wraps. Three levels resolve lowest-first: verticalAlign on the table, then getRowVerticalAlign(row, index), then the column's own verticalAlign. The column wins because a per-column value describes that column's content type — an actions column or a status badge that should stay centred however tall the row gets — so it survives a row-wide sweep.",
    code: `// Horizontal: a column property, unchanged.
//   align?: "left" | "center" | "right"      headerAlign?: same, when the header differs
//   number and actions columns default to "right"

// Vertical: resolved lowest-first, table -> row -> column.
<Datatable
  columns={columns}
  rows={rows}
  verticalAlign="top"                        // every cell, unless something below overrides
  getRowVerticalAlign={(row) =>              // one row; undefined falls through to the table value
    row.expanded ? "top" : undefined}
/>

const columns = [
  { field: "notes", wrapText: true },                              // tall cells
  { field: "status", align: "center" },                            // horizontal
  { field: "amount", type: "number" },                             // right by default
  { field: "actions", type: "actions", verticalAlign: "middle" },  // stays centred regardless
];

// Resolved in JS and emitted as one data-valign on the cell, not three competing CSS rules -
// so the precedence is readable in the code and an unrelated stylesheet edit cannot reorder it.
// wrapText cells still default to "top"; an explicit verticalAlign beats it.`,
    render: () => <AlignmentDemo />,
  },
  {
    title: "Row-level tint — getRowStyle / getRowClassName",
    description:
      "Style a WHOLE row from its own state — the row-level counterpart to a column's cellStyle, so marking a row no longer means repeating cellStyle on every column (and works when the columns come from a schema). A background reaches the cells through the --twc-dt-row-bg custom property, because each cell paints its own opaque surface. Layering, bottom to top: cell surface → row tint → hover → selection → cellStyle. Applies to every data row, pinned ones included; not to group headers or pivot aggregate rows.",
    code: `// getRowStyle(row, index)     => React.CSSProperties | undefined   (inline, on the <tr>)
// getRowClassName(row, index) => string | undefined                (appended to twc-dt__row)
//
// A background (or backgroundColor) is forwarded to the row's CELLS through the --twc-dt-row-bg
// custom property: .twc-dt__td paints an opaque surface of its own, so a background left on the
// <tr> would sit behind it and show nothing. Every other declaration lands on the <tr>. Sticky
// positioning and measured row height are applied AFTER yours, so a hook cannot break row pinning
// or row resizing.
//
// Layering is ONE rule: the tint is the bottom layer above the cell's plain surface, and every
// built-in state covers it — hover, selection, activeRowId, a pinned or grabbed row, the diff
// washes, cell selection/editing, and an inline cellStyle over all of them. A row tint is a
// data-derived wash; nothing data-derived should hide an interaction state. So selection stays
// legible on a tinted row, hover feedback is never lost, and a per-cell state wins with nothing
// to compose on your side. If you need a tint that outranks hover, use getRowClassName with a
// rule beating (0,3,0) - note .twc-dt__row.my-row .twc-dt__td IS (0,3,0), a tie decided by source
// order, so add an element: tr.twc-dt__row.my-row .twc-dt__td is (0,3,1).
// Scope: every data row. Cells in a pinned COLUMN pick the tint up, so a tinted row shows no hole
// where a frozen column scrolls over it; a row pinned from the ⋮ menu keeps its class but loses
// the background tint while pinned, like a selected one. Not group headers or pivot aggregates.
// (No stripe in that list: Datatable does not zebra-stripe data rows — only the pivot grid does,
// and the hook is not applied to pivot rows — so a tint never competes with one.)
const TONE = { overdue: "danger", "at risk": "warning", delivered: "success" };

<Datatable
  columns={columns}
  rows={shipments}
  rowKey={(r) => r.id}
  checkboxSelection
  getRowStyle={(row) => {
    const tone = TONE[row.state];
    // Composite over --color-surface (opaque): the tint reaches pinned cells too, and a translucent
    // background on a sticky cell would let scrolled-under rows bleed through it.
    return tone ? { background: \`color-mix(in srgb, var(--color-\${tone}) 12%, var(--color-surface))\` } : undefined;
  }}
/>

// Class form — the escape hatch, for when you deliberately want the tint to OUTRANK hover/selection.
// Note it is not the heavy hammer "inline wins" would suggest the other way round: getRowStyle's
// background is routed through --twc-dt-row-bg and read by the (0,1,0) base rule, so it is the LOWEST
// layer; a class rule of your own can beat (0,3,0) and sit above the cues instead.
// (Code-only here: the docs site ships no stylesheet of its own.)
//   getRowClassName={(row) => (row.state === "overdue" ? "row-overdue" : undefined)}
//   .row-overdue .twc-dt__td { font-weight: 600 }`,
    render: () => <RowTintDemo />,
  },
  {
    title: "Expandable / collapsible rows",
    description:
      "Give each row an expand chevron that reveals a full-width detail panel via renderRowDetail(row). Return null for a row to make it non-expandable. Expansion is uncontrolled by default; pass expandedRowIds + onExpandedRowsChange to control it. (First pass — not yet supported with virtualized.)",
    code: `// renderRowDetail(row) => ReactNode  (return null ⇒ that row isn't expandable)
// Adds a leading chevron column + a full-width detail <tr> under each expanded row.
const columns = [
  { field: "name", headerName: "Name" },
  { field: "role", headerName: "Role" },
  { field: "department", headerName: "Department" },
  { field: "seats", headerName: "Seats", type: "number" },
];

<Datatable
  columns={columns}
  rows={rows}
  rowKey={(r) => r.id}
  renderRowDetail={(row) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
      <div><Text size="sm" tone="muted">Email</Text><Text size="sm">{row.email}</Text></div>
      <div><Text size="sm" tone="muted">Country</Text><Text size="sm">{row.country}</Text></div>
      <div><Text size="sm" tone="muted">Status</Text><Text size="sm">{row.status}</Text></div>
    </div>
  )}
  // Optional controlled mode:  expandedRowIds={openIds} onExpandedRowsChange={setOpenIds}
/>`,
    render: () => <RowDetailDemo />,
  },
  {
    title: "Lazy row-tree (expandable parent rows)",
    description:
      "A hierarchical grid: parent rows expand to reveal CHILD rows in the SAME columns (not a panel). getRowCanExpand draws the chevron; client mode uses getSubRows, server mode folds the expanded set into onServerChange (`expanded`) so the host returns children inline. getRowDepth indents nested rows.",
    code: `// Parent rows expand to CHILD rows in the same columns (vs renderRowDetail's panel).
// getRowCanExpand(row) => boolean   draws the chevron on parents
// client: getSubRows(row) => T[]    children spliced in as real rows
// server: expanded set is folded into onServerChange({ ...query, expanded }); host returns children inline
const columns = [
  { field: "name", headerName: "Name" },
  { field: "type", headerName: "Type" },
  { field: "status", headerName: "Status" },
];

<Datatable
  columns={columns}
  rows={rows}
  rowKey={(r) => r.id}
  getRowCanExpand={(r) => !!childrenOf[r.id]}
  getSubRows={(r) => childrenOf[r.id] || []}
  // server mode instead: serverMode rowCount={total} onServerChange={q => fetch(q /* incl. q.expanded */)}
/>`,
    render: () => <RowTreeDemo />,
  },
  {
    title: "Custom column header (renderHeader)",
    description:
      "renderHeader({ column }) renders a custom node in the header cell — here a label with a trailing (i) Tooltip that explains a column whose meaning isn't self-evident. headerName stays the plain-text label used for quick-search, the Columns menu, export, aggregation, and the sort/resize a11y labels, so the custom header can't break those (a non-string headerName no longer throws in the Columns menu either).",
    code: `<Datatable
  rows={rows}
  rowKey={(r) => r.id}
  columns={[
    { field: "name", headerName: "Name" },
    { field: "role", headerName: "Role" },
    {
      field: "seats",
      headerName: "Seats", // stays the search / export / a11y label
      type: "number",
      sortable: false,     // the header hosts a focusable Tooltip trigger — don't nest it in the sort button
      renderHeader: ({ column }) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {column.headerName}
          <Tooltip label="Paid seats included in the plan. Overages bill monthly." placement="bottom">
            <span tabIndex={0} aria-label="About Seats" style={{ cursor: "help" }}>ⓘ</span>
          </Tooltip>
        </span>
      ),
    },
    { field: "mrr", headerName: "MRR", type: "number" },
  ]}
/>`,
    render: () => {
      const rows = makePeople(6);
      return (
        <Datatable
          rows={rows}
          rowKey={(r) => r.id}
          pageSize={0}
          columns={[
            { field: "name", headerName: "Name", width: 210, renderCell: NameCell },
            { field: "role", headerName: "Role", width: 120 },
            {
              field: "seats", headerName: "Seats", type: "number", width: 150, sortable: false,
              renderHeader: ({ column }) => (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-1-5)" }}>
                  {column.headerName}
                  <Tooltip label="Paid seats included in the plan. Overages bill monthly." placement="bottom">
                    <span tabIndex={0} aria-label="About Seats" style={{ display: "inline-flex", color: "var(--color-text-subtle)", cursor: "help" }}>ⓘ</span>
                  </Tooltip>
                </span>
              ),
            },
            { field: "mrr", headerName: "MRR", type: "number", width: 120, valueFormatter: (v) => usd(v) },
          ]}
        />
      );
    },
  },
  {
    title: "Rows that cannot be selected",
    description:
      "checkboxSelection is one boolean for the whole grid, so a grid whose rows are not uniformly actionable had no way to say so — a suspended account got a checkbox identical to an active one, and the only place left to notice was the batch action, after the click. isRowSelectable (#540) is evaluated where the checkbox is rendered: a row returning false renders a disabled box, is skipped by select-all, and never enters the selection batchActions and selectionSummary receive. So the count is already true — press Select all and it says 'suspended' nowhere. rowSelectionDisabledReason carries the why, by the same argument disabledReason makes for a batch button.",
    code: `<Datatable
  columns={cols}
  rows={people}
  rowKey={(r) => r.id}
  checkboxSelection
  isRowSelectable={(r) => r.status !== "suspended"}
  rowSelectionDisabledReason={(r) => \`\${r.name}'s account is suspended — nothing to act on.\`}
  batchActions={[{ label: "Send invite", onClick: (keys) => alert(keys.length + " invites") }]}
  selectionSummary={(keys) => <Text size="sm" tone="muted">{keys.length} selectable</Text>}
  height={320}
/>`,
    render: () => {
      const rows = makePeople(10).map((r, i) => (i % 3 === 1 ? { ...r, status: "suspended" } : r));
      return (
        <Datatable
          columns={[
            { field: "name", header: "Name", minWidth: 160 },
            { field: "role", header: "Role", width: 120 },
            {
              field: "status", header: "Status", width: 120,
              renderCell: (v) => <Badge tone={STATUS_TONE[v]} size="sm">{v}</Badge>,
            },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
          checkboxSelection
          isRowSelectable={(r) => r.status !== "suspended"}
          rowSelectionDisabledReason={(r) => `${r.name}'s account is suspended — nothing to act on.`}
          batchActions={[{ label: "Send invite", onClick: () => {} }]}
          selectionSummary={(keys) => <Text size="sm" tone="muted">{keys.length} selectable</Text>}
          height={320}
        />
      );
    },
  },
  {
    title: "A selection the host owns",
    description:
      "selectedKeys + onSelectionChange (#541), the same uncontrolled/controlled split page/onPageChange has. Without it the grid owned the selection and the host could only CLEAR it, from inside a batch action's onClick — so an ordinary rows refresh left ticked keys with no row to untick them from, and the toolbar said '3 selected' with two rows on screen. Press Remove below: it drops the row AND prunes its key, which is only possible because the selection is a prop. onRowSelectionChange still fires as the observation hook it has always been.",
    code: `const [keys, setKeys] = React.useState([]);
const [rows, setRows] = React.useState(people);

const remove = () => {
  const gone = new Set(keys);
  setRows((rs) => rs.filter((r) => !gone.has(r.id)));
  setKeys([]);                      // prune, which no gesture could do before
};

<Datatable
  columns={cols}
  rows={rows}
  rowKey={(r) => r.id}
  checkboxSelection
  selectedKeys={keys}
  onSelectionChange={setKeys}
  batchActions={[{ label: "Remove", danger: true, onClick: remove }]}
  height={320}
/>`,
    render: () => {
      const Harness = () => {
        const [keys, setKeys] = React.useState([]);
        const [rows, setRows] = React.useState(() => makePeople(8));
        const remove = () => {
          const gone = new Set(keys);
          setRows((rs) => rs.filter((r) => !gone.has(r.id)));
          setKeys([]);
        };
        return (
          <div>
            <Text size="sm" tone="muted" style={{ marginBottom: 8 }}>
              The host holds {keys.length === 0 ? "no keys" : `[${keys.join(", ")}]`} — {rows.length} rows left.
            </Text>
            <Datatable
              columns={[
                { field: "name", header: "Name", minWidth: 160 },
                { field: "role", header: "Role", width: 120 },
                { field: "department", header: "Department", width: 150 },
              ]}
              rows={rows}
              rowKey={(r) => r.id}
              checkboxSelection
              selectedKeys={keys}
              onSelectionChange={setKeys}
              batchActions={[{ label: "Remove", danger: true, onClick: remove }]}
              height={320}
            />
          </div>
        );
      };
      return <Harness />;
    },
  },
  {
    title: "Drag a row taller, and keep it",
    description:
      "rowResize was the one user resize that did not survive a reload (#542): the height lived in a map that never left the component, while columnWidths, filterPanelSize and the rest all round-trip through DatatableState. It now does — and by default the drag sets ONE height for every row, because a row key is a record id and a per-row map grows an entry for every row anyone has ever dragged, with no bound. One number is bounded, survives paging, and applies to rows you have never scrolled to: it is density with a continuous scale. Pass rowResize=\"row\" for the per-row gesture, and persistRowHeights if your storage can take the map. This grid has NO checkbox column on purpose: until #556 the handle only ever mounted inside the checkbox cell, so rowResize was inert on every grid without checkboxSelection — and where it did mount, the strip was 44px wide in the bottom-left corner rather than the row's full bottom edge (#557), because a pinned cell is position:sticky and became its containing block. The handle is also keyboard-reachable now (#558): Tab to it, then Arrow keys for a fine step, PageUp/PageDown for a coarse one, Home for the floor.",
    code: `<Datatable
  columns={cols}
  rows={people}
  rowKey={(r) => r.id}
  rowResize                 // "row" for the per-row gesture
  stateKey="demo-rows"      // the height comes back on reload
  onRowResize={(h) => console.log("every row is now", h, "px")}
  height={320}
/>`,
    render: () => (
      <Datatable
        columns={[
          { field: "name", header: "Name", minWidth: 160 },
          { field: "email", header: "Email", minWidth: 200, wrapText: true },
          { field: "department", header: "Department", width: 150 },
        ]}
        rows={makePeople(8)}
        rowKey={(r) => r.id}
        rowResize
        height={320}
      />
    ),
  },
  {
    title: "Drag the grid's own height",
    description:
      "Column widths were a user resize that persisted, and row height became one in 1.52 — the grid's own height was neither (#559). It was a developer constant with no affordance and no state field, although it is the number that decides how many rows a reader sees at once: a 13-inch laptop and a 27-inch monitor got the same 440px window onto the same data. Row height is not a substitute, because shortening rows to fit more of them in trades legibility for quantity. heightResize puts a grip on the bottom edge and DatatableState.height carries the result, so it round-trips with no opt-in; height stays the STARTING value rather than a cap, so existing call sites render unchanged. The ceiling is the viewport (95% of the window, re-measured on resize) because a flat pixel ceiling goes stale on another screen. The grip takes the COLUMN resizer's keyboard contract — Arrows, PageUp/PageDown, and Home/End for the bounds, since here \"as tall as my screen\" is worth one keystroke.",
    code: `<Datatable
  columns={cols}
  rows={people}
  rowKey={(r) => r.id}
  height={240}              // the STARTING height, not a cap
  heightResize              // drag the bottom edge, or Tab to it and use the arrows
  stateKey="demo-height"    // comes back on reload, like columnWidths
/>`,
    render: () => (
      <Datatable
        columns={[
          { field: "name", header: "Name", minWidth: 160 },
          { field: "email", header: "Email", minWidth: 200 },
          { field: "department", header: "Department", width: 150 },
        ]}
        rows={makePeople(24)}
        rowKey={(r) => r.id}
        height={240}
        heightResize
      />
    ),
  },
];

export default variations;
