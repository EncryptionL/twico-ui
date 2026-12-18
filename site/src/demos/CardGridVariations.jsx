import React from "react";
import { CardGrid, Card, Checkbox, Heading, Text, Badge, runDatatableQuery } from "twico-ui";

const DATA = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  name: `Item ${String(i + 1).padStart(2, "0")}`,
  price: ((i * 37) % 400) + 40,
  category: ["Lighting", "Seating", "Desks", "Storage", "Decor"][i % 5],
}));

const ProductCard = (p) => (
  <Card fullHeight>
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <Heading level={4} style={{ margin: 0 }}>{p.name}</Heading>
      <Badge variant="soft" size="sm" tone="neutral">{p.category}</Badge>
      <Text tone="muted" style={{ marginTop: 4 }}>${p.price}</Text>
    </div>
  </Card>
);

// Server mode: a fake backend resolves the query against DATA using runDatatableQuery — the
// exact semantics the client mode uses — after a short delay so the loading overlay is visible.
function ServerCardGrid() {
  const [state, setState] = React.useState({ rows: [], total: 0, loading: true });
  const load = React.useCallback((query) => {
    setState((s) => ({ ...s, loading: true }));
    const id = setTimeout(() => {
      const { rows, total } = runDatatableQuery(DATA, query, { columns: [{ field: "price", type: "number" }] });
      setState({ rows, total, loading: false });
    }, 500);
    return () => clearTimeout(id);
  }, []);
  return (
    <CardGrid
      serverMode
      rows={state.rows}
      rowCount={state.total}
      loading={state.loading}
      onServerChange={load}
      rowKey="id"
      minChildWidth="14rem"
      pageSize={8}
      pageSizeOptions={[8, 16, 40]}
      searchable
      sortOptions={[{ field: "name", label: "Name" }, { field: "price", label: "Price", type: "number" }]}
      renderCard={ProductCard}
    />
  );
}

const variations = [
  {
    title: "Client grid",
    description: "A responsive card grid over an in-memory array, paginated locally.",
    code: `<CardGrid rows={items} rowKey="id" minChildWidth="14rem" pageSize={8}
  renderCard={(p) => <ProductCard {...p} />} />`,
    render: () => (
      <CardGrid rows={DATA} rowKey="id" minChildWidth="14rem" pageSize={8} pageSizeOptions={[8, 16, 40]} renderCard={ProductCard} />
    ),
  },
  {
    title: "Pagination off",
    description: "pageSize={0} renders every row and draws no footer at all — for a short, complete list that should not be cut into pages. Two things to know: CardGrid has no virtualization, so a long list really does mount every card; and in serverMode the emitted query carries pageSize: 0, which the backend must read as \"no limit\", not \"fetch nothing\".",
    code: `<CardGrid rows={items.slice(0, 13)} rowKey="id" pageSize={0}
  minChildWidth="14rem" renderCard={(p) => <ProductCard {...p} />} />`,
    render: () => (
      <CardGrid rows={DATA.slice(0, 13)} rowKey="id" minChildWidth="14rem" pageSize={0} renderCard={ProductCard} />
    ),
  },
  {
    title: "Footer only when it pages",
    description: 'showFooter="auto" keeps the footer while it still has something to offer and hides it otherwise — search for "Desks" here and eight of the forty rows match, one page holds them, and the footer goes. Enlarging the page size does NOT hide it, because the per-page selector lives in the footer and would take itself away. Pass false to hide it always, or leave the default true to keep the row count visible even on one page (including the "No results" line that tells a reader their search found nothing).',
    code: `<CardGrid
  rows={items}
  searchable
  pageSize={8}
  showFooter="auto"   // true (default) | false | "auto"
  renderCard={(p) => <ProductCard {...p} />}
/>`,
    render: () => (
      <CardGrid rows={DATA} rowKey="id" minChildWidth="14rem" pageSize={8} searchable showFooter="auto" renderCard={ProductCard} />
    ),
  },
  {
    title: "Search + sort toolbar",
    description: "searchable adds a quick-search box; sortOptions renders a sort field + direction toggle.",
    code: `<CardGrid
  rows={items}
  searchable
  sortOptions={[
    { field: "name", label: "Name" },
    { field: "price", label: "Price", type: "number" },
  ]}
  renderCard={(p) => <ProductCard {...p} />}
/>`,
    render: () => (
      <CardGrid rows={DATA} rowKey="id" minChildWidth="14rem" pageSize={8} pageSizeOptions={[8, 16, 40]} searchable
        sortOptions={[{ field: "name", label: "Name" }, { field: "price", label: "Price", type: "number" }]} renderCard={ProductCard} />
    ),
  },
  {
    title: "Server mode",
    description: "serverMode emits { page, pageSize, sort, filters, quickFilter } and consumes { rows, rowCount, loading } — here backed by a fake 500 ms fetch so the loading overlay shows.",
    code: `function ServerCardGrid() {
  const [state, setState] = React.useState({ rows: [], total: 0, loading: true });
  const load = (query) => {
    setState((s) => ({ ...s, loading: true }));
    fetchPage(query).then(({ rows, total }) => setState({ rows, total, loading: false }));
  };
  return (
    <CardGrid
      serverMode
      rows={state.rows} rowCount={state.total} loading={state.loading}
      onServerChange={load}
      pageSize={8} searchable
      sortOptions={[{ field: "name", label: "Name" }, { field: "price", label: "Price", type: "number" }]}
      renderCard={(p) => <ProductCard {...p} />}
    />
  );
}`,
    render: () => <ServerCardGrid />,
  },
  {
    title: "Selection and batch actions",
    description:
      "`checkboxSelection` is the same prop as on Datatable. The grid draws the checkbox over each card (`selectionPlacement`), marks a selected card with a ring rather than a tint — a background tint is invisible behind a thumbnail — and shows a toolbar with your `batchActions` once anything is picked. Select-all is page-scoped, and a batch action's `disabled`/`disabledReason` can be predicates over the selection.",
    code: `<CardGrid
  rows={products} rowKey="id" pageSize={8}
  checkboxSelection
  onRowSelectionChange={(keys, rows) => console.log(keys, rows)}
  batchActions={[
    { label: "Compare", onClick: (keys, rows, clear) => { compare(rows); clear(); } },
    {
      label: "Download as ZIP",
      disabled: (keys, rows) => rows.length > 3,
      disabledReason: (keys, rows) => \`\${rows.length} items selected; at most 3 per archive\`,
      onClick: (keys) => download(keys),
    },
  ]}
  renderCard={(p) => <ProductCard {...p} />} />`,
    render: () => (
      <CardGrid
        rows={DATA} rowKey="id" minChildWidth="14rem" pageSize={8}
        checkboxSelection
        batchActions={[
          { label: "Compare", onClick: (keys, rows, clear) => clear() },
          {
            label: "Download as ZIP",
            disabled: (keys, rows) => rows.length > 3,
            disabledReason: (keys, rows) => `${rows.length} items selected; at most 3 per archive`,
            onClick: () => {},
          },
        ]}
        renderCard={ProductCard}
      />
    ),
  },
  {
    title: "Selection control inside your own card",
    description:
      "With `selectionPlacement=\"none\"` the grid draws no overlay and hands `renderCard` a third argument — `{ selected, toggle }` — so the control can live inside your layout without you re-implementing any selection state.",
    code: `<CardGrid
  rows={products} rowKey="id" pageSize={8}
  checkboxSelection selectionPlacement="none"
  renderCard={(p, i, { selected, toggle }) => (
    <Card>
      <Checkbox checked={selected} onChange={toggle} label={p.name} />
    </Card>
  )} />`,
    render: () => (
      <CardGrid
        rows={DATA.slice(0, 8)} rowKey="id" minChildWidth="14rem" pageSize={8} showPageSize={false}
        checkboxSelection selectionPlacement="none"
        renderCard={(p, i, sel) => (
          <Card style={{ padding: "var(--space-3)" }}>
            <Checkbox checked={sel.selected} onChange={sel.toggle} label={p.name} />
          </Card>
        )}
      />
    ),
  },
  {
    title: "Empty state",
    description: "A custom emptyState shows when there are no rows and the grid is not loading.",
    code: `<CardGrid rows={[]} emptyState="No products match your filters." renderCard={(p) => <ProductCard {...p} />} />`,
    render: () => <CardGrid rows={[]} emptyState="No products match your filters." renderCard={ProductCard} />,
  },
  {
    title: "A selection the host owns",
    description:
      "CardGrid has owned the selection since #478, which is the right place for it — and the host had no way to clear or correct it except from inside a batch action's onClick. So an ordinary host-driven rows refresh left ticked keys with no card to untick them from: the toolbar said '3 selected' with two cards on screen, the summary priced three, and onClick was handed three. selectedKeys + onSelectionChange (#541) is the same split page/onPageChange already has. Press Remove: it drops the cards AND prunes their keys, which is the step that was impossible before.",
    code: `const [keys, setKeys] = React.useState([]);
const [rows, setRows] = React.useState(products);

const remove = () => {
  const gone = new Set(keys);
  setRows((rs) => rs.filter((r) => !gone.has(r.id)));
  setKeys([]);                      // prune, which no gesture could do before
};

<CardGrid
  rows={rows}
  rowKey="id"
  pageSize={8}
  checkboxSelection
  selectedKeys={keys}
  onSelectionChange={setKeys}
  selectionSummary={(keys, picked) => (
    <Text size="sm" tone="muted">\${picked.reduce((a, p) => a + p.price, 0)}</Text>
  )}
  batchActions={[{ label: "Remove", danger: true, onClick: remove }]}
  renderCard={ProductCard}
/>`,
    render: () => {
      const Harness = () => {
        const [keys, setKeys] = React.useState([]);
        const [rows, setRows] = React.useState(() => DATA.slice(0, 12));
        const remove = () => {
          const gone = new Set(keys);
          setRows((rs) => rs.filter((r) => !gone.has(r.id)));
          setKeys([]);
        };
        return (
          <div>
            <Text size="sm" tone="muted" style={{ marginBottom: 8 }}>
              The host holds {keys.length === 0 ? "no keys" : `[${keys.join(", ")}]`} — {rows.length} cards left.
            </Text>
            <CardGrid
              rows={rows}
              rowKey="id"
              pageSize={8}
              minChildWidth="12rem"
              checkboxSelection
              selectedKeys={keys}
              onSelectionChange={setKeys}
              selectionSummary={(ks, picked) => (
                <Text size="sm" tone="muted">${picked.reduce((a, p) => a + p.price, 0)}</Text>
              )}
              batchActions={[{ label: "Remove", danger: true, onClick: remove }]}
              renderCard={ProductCard}
            />
          </div>
        );
      };
      return <Harness />;
    },
  },
];

export default variations;
