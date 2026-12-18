import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { Datatable, runDatatableQuery } from "../components/data-display/Datatable.jsx";

// #620: `pageSize={0}` means "pagination off". The component honoured that for RENDERING
// (`const paginated = pageSize > 0` gates the slice, the pager and the footer's from-to range) but
// both of its outbound payloads carried the COERCED `sizeVal` - a 10 the prop never asked for.
//
// The visible symptom: with `paginated` false the footer takes its no-range branch and prints
// `<b>{totalRows}</b> rows`, so `serverMode` + `rowCount={5000}` + `pageSize={0}` displayed
// "5,000 rows" beside the ten the host had been asked for, with no pager to reach the rest.
//
// `sizeVal` stays coerced on purpose - it is the divisor for `totalPages` and the multiplier for the
// footer's from/to, where a 0 is a division by zero. Only what the component EMITS changed, which
// also puts it back in step with CardGrid (#613).

const COLS = [{ field: "name", headerName: "Name" }, { field: "n", headerName: "N", type: "number" }];
const ROWS = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}`, n: i + 1 }));

const settle = async (fn) => vi.waitFor(() => expect(fn).toHaveBeenCalled(), { timeout: 2000 });
const last = (fn) => fn.mock.calls[fn.mock.calls.length - 1][0];
const bodyRows = (c) => c.querySelectorAll("tbody tr.twc-dt__row").length;
// The footer's own summary - "1-10 of 40 rows" when paginated, a bare "40 rows" when not. Scoped,
// because the grid's number column renders a cell reading "40" too.
const status = (c) => c.querySelector(".twc-dt__status").textContent.replace(/\s+/g, " ").trim();
const pager = (c) => c.querySelector('.twc-dt__footer-row[data-pager="true"]');

afterEach(() => { cleanup(); try { window.localStorage.clear(); } catch { /* jsdom w/o storage */ } });

describe("#620 serverMode + pageSize={0} reports pageSize: 0", () => {
  it("emits 0, not the coerced 10", async () => {
    const onServerChange = vi.fn();
    render(<Datatable columns={COLS} rows={ROWS.slice(0, 10)} rowKey={(r) => r.id}
      serverMode rowCount={5000} pageSize={0} onServerChange={onServerChange} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(0);
  });

  it("still emits the real page size when pagination is ON", async () => {
    const onServerChange = vi.fn();
    render(<Datatable columns={COLS} rows={ROWS.slice(0, 25)} rowKey={(r) => r.id}
      serverMode rowCount={5000} pageSize={25} onServerChange={onServerChange} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(25);
  });

  it("emits 0 on the CONTROLLED branch too (onPageSizeChange supplied)", async () => {
    // sizeVal has two paths - `pageSizeControlled ? (pageSize > 0 ? pageSize : 10) : internalRpp` -
    // and the coercion sits in both, so the fix has to hold for both.
    const onServerChange = vi.fn();
    render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id}
      serverMode rowCount={40} pageSize={0} onPageSizeChange={() => { }} onServerChange={onServerChange} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(0);
  });

  it("re-notifies when the prop is flipped 10 -> 0 at runtime", async () => {
    // The dep guard. Uncontrolled, flipping 10 -> 0 leaves `internalRpp` (and so `sizeVal`) at 10,
    // so `sizeVal` alone never changes and the effect would not re-run: the server would keep being
    // asked for ten rows after pagination had been switched off. `paginated` is the dep that moves.
    const onServerChange = vi.fn();
    const props = { columns: COLS, rows: ROWS, rowKey: (r) => r.id, serverMode: true, rowCount: 40, onServerChange };
    const { rerender } = render(<Datatable {...props} pageSize={10} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(10);
    onServerChange.mockClear();
    rerender(<Datatable {...props} pageSize={0} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(0);
  });

  it("re-notifies when the prop is flipped 0 -> 10 again", async () => {
    const onServerChange = vi.fn();
    const props = { columns: COLS, rows: ROWS, rowKey: (r) => r.id, serverMode: true, rowCount: 40, onServerChange };
    const { rerender } = render(<Datatable {...props} pageSize={0} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(0);
    onServerChange.mockClear();
    rerender(<Datatable {...props} pageSize={10} />);
    await settle(onServerChange);
    expect(last(onServerChange).pageSize).toBe(10);
  });

  it("the emitted query round-trips through runDatatableQuery as 'no limit'", () => {
    // What the fix is FOR: the library's own runner already reads 0 as every row, so a host that
    // pipes the payload straight into it now gets the grid it asked for. The old payload sliced to 10.
    const q0 = { page: 0, pageSize: 0, sort: null, quickFilter: "", filters: [] };
    const q10 = { ...q0, pageSize: 10 };
    expect(runDatatableQuery(ROWS, q0, { columns: COLS }).rows).toHaveLength(40);
    expect(runDatatableQuery(ROWS, q10, { columns: COLS }).rows).toHaveLength(10);
  });

  it("end to end: an adapter that honours 0 fills the grid the footer counts", async () => {
    // The whole symptom in one test. Before the fix this rendered ten rows under a "40 rows" footer.
    function Host() {
      const [state, setState] = React.useState({ rows: [], total: 0 });
      const onServerChange = React.useCallback((q) => {
        const res = runDatatableQuery(ROWS, { ...q, filters: q.filters || [] }, { columns: COLS });
        setState({ rows: res.rows, total: res.total });
      }, []);
      return <Datatable columns={COLS} rows={state.rows} rowKey={(r) => r.id} serverMode
        rowCount={state.total} pageSize={0} onServerChange={onServerChange} />;
    }
    const { container } = render(<Host />);
    await vi.waitFor(() => expect(bodyRows(container)).toBe(40), { timeout: 2000 });
    expect(status(container)).toBe("40 rows");  // not "40 rows" over ten of them
    expect(pager(container)).toBeNull();        // and no pager, since `paginated` is false
  });
});

describe("#620 the state snapshot records the contract too", () => {
  it("onStateChange carries pageSize: 0", async () => {
    const onStateChange = vi.fn();
    render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} onStateChange={onStateChange} />);
    await settle(onStateChange);
    expect(last(onStateChange).pageSize).toBe(0);
  });

  it("onStateChange still carries a real page size when pagination is on", async () => {
    const onStateChange = vi.fn();
    render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={25} onStateChange={onStateChange} />);
    await settle(onStateChange);
    expect(last(onStateChange).pageSize).toBe(25);
  });

  it("a snapshot holding 0 restores without disabling a paginated grid", () => {
    // Restore seeds `internalRpp` with `s.pageSize > 0 ? s.pageSize : 10`, so a 0 round-trips to the
    // 10 default; whether the grid paginates is the live PROP's call, not the snapshot's.
    const key = "t620-restore";
    window.localStorage.setItem(key, JSON.stringify({ pageSize: 0 }));
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={10} stateKey={key} />);
    expect(bodyRows(container)).toBe(10);
    expect(pager(container)).toBeTruthy();
    expect(status(container)).toBe("Showing 1–10 of 40 rows");
  });

  it("a snapshot holding 0 leaves an unpaginated grid unpaginated", () => {
    const key = "t620-restore-0";
    window.localStorage.setItem(key, JSON.stringify({ pageSize: 0 }));
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} stateKey={key} />);
    expect(bodyRows(container)).toBe(40);
    expect(pager(container)).toBeNull();
  });

  it("the persisted snapshot re-writes when the prop is flipped 10 -> 0", async () => {
    // Same dep guard as the server effect, on the other payload.
    const onStateChange = vi.fn();
    const props = { columns: COLS, rows: ROWS, rowKey: (r) => r.id, onStateChange };
    const { rerender } = render(<Datatable {...props} pageSize={10} />);
    await settle(onStateChange);
    expect(last(onStateChange).pageSize).toBe(10);
    onStateChange.mockClear();
    rerender(<Datatable {...props} pageSize={0} />);
    await settle(onStateChange);
    expect(last(onStateChange).pageSize).toBe(0);
  });
});

describe("#620 pageSize={0} still renders and counts correctly client-side", () => {
  it("renders every row with no pager, and the footer shows the plain total", () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} />);
    expect(bodyRows(container)).toBe(40);
    expect(pager(container)).toBeNull();
    expect(status(container)).toBe("40 rows");
  });

  it("the per-page selector is gone, so internalRpp cannot drift", () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} />);
    expect(container.querySelector(".twc-dt__rpp")).toBeNull();
  });

  it("sorting an unpaginated grid keeps every row (sizeVal is not a divisor by accident)", () => {
    const { container } = render(<Datatable columns={COLS} rows={ROWS} rowKey={(r) => r.id} pageSize={0} />);
    const head = container.querySelectorAll("thead th button, thead th .twc-dt__hcell")[0];
    if (head) fireEvent.click(head);
    expect(bodyRows(container)).toBe(40);
  });
});
