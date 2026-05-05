import { useEffect, useState } from "react";
import {
  Package,
  Search,
  Repeat,
  Plus,
  ArrowRight,
  Check,
  X,
  Clock,
  LayoutDashboard,
  Store,
  ListChecks,
  ShieldCheck,
  ChevronRight,
  Inbox,
  GripVertical,
  Trophy,
  Building2,
  Hash,
  Boxes,
} from "lucide-react";

const SEED_INVENTORY = [
  {
    id: "INV-1042",
    retailer: "Sydney Outlet Co.",
    styleNo: "FW-2419",
    name: "Aspen Trail Runner",
    size: "EU 41-45 (full size range)",
    colour: "Sand / Bone",
    quantity: 24,
    condition: "New, boxed",
    preferred: "Loafers or Chelsea boots",
    notes: "End-of-season excess inventory",
  },
  {
    id: "INV-1043",
    retailer: "Melbourne Footwear Group",
    styleNo: "MX-3308",
    name: "Marlowe Penny Loafer",
    size: "EU 38-42",
    colour: "Espresso",
    quantity: 12,
    condition: "New, no box",
    preferred: "Men's sneakers",
    notes: "Boxes missing, pairs are unused",
  },
  {
    id: "INV-1044",
    retailer: "Gold Coast Fashion Hub",
    styleNo: "BR-1190",
    name: "Bronson Chelsea Boot",
    size: "EU 42-44",
    colour: "Onyx",
    quantity: 8,
    condition: "New, boxed",
    preferred: "Open to all categories",
    notes: "Slow local sell-through",
  },
  {
    id: "INV-1045",
    retailer: "Perth Retail Partners",
    styleNo: "DP-2207",
    name: "Daphne Ballet Flat",
    size: "EU 36-40",
    colour: "Bone",
    quantity: 18,
    condition: "Customer return, unworn",
    preferred: "Black ballet flats",
    notes: "Fully quality checked",
  },
];

const SEED_REQUESTS = [
  {
    id: "REQ-2031",
    requester: "Me",
    requestedItem: "Cypress Low Sneaker · CY-4401",
    offeredItem: "Aspen Trail Runner · FW-2419",
    status: "Approved",
    date: "Apr 28",
  },
  {
    id: "REQ-2030",
    requester: "Gold Coast Fashion Hub",
    requestedItem: "Marlowe Penny Loafer · MX-3308",
    offeredItem: "Bronson Chelsea Boot · BR-1190",
    status: "Pending",
    date: "May 2",
  },
];

const cls = (...xs) => xs.filter(Boolean).join(" ");

const StatusBadge = ({ status }) => {
  const map = {
    Pending: "bg-amber-50 text-amber-800 ring-amber-200",
    Approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    Rejected: "bg-rose-50 text-rose-800 ring-rose-200",
  };
  return (
    <span
      className={cls(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        map[status]
      )}
    >
      <span
        className={cls(
          "h-1.5 w-1.5 rounded-full",
          status === "Pending" && "bg-amber-500 animate-pulse",
          status === "Approved" && "bg-emerald-500",
          status === "Rejected" && "bg-rose-500"
        )}
      />
      {status}
    </span>
  );
};

export default function EverAustraliaExchange() {
  const [view, setView] = useState("dashboard");
  const [inventory] = useState(SEED_INVENTORY);
  const [requests, setRequests] = useState(SEED_REQUESTS);
  const [showAddStock, setShowAddStock] = useState(false);
  const [requestTarget, setRequestTarget] = useState(null);
  const [rankingTarget, setRankingTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const [myStock, setMyStock] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [confirmSwap, setConfirmSwap] = useState(null);

  useEffect(() => {
    const id = "atelier-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);

  const rankedInventory = [...inventory, ...myStock].sort(
    (a, b) => b.quantity - a.quantity
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const openRequestForItem = (item) => {
    setRankingTarget(null);
    setRequestTarget(item);
  };

  const handleAddStock = (item) => {
    const newItem = {
      ...item,
      id: `INV-${1100 + inventory.length + myStock.length}`,
      retailer: "My Store",
      quantity: Number(item.quantity) || 1,
    };
    setMyStock((s) => [newItem, ...s]);
    setShowAddStock(false);
    showToast("Inventory uploaded and added to the live ranking.");
    setView("marketplace");
  };

  const handleRequest = (note, offered) => {
    if (!requestTarget) return;
    const offeredText = offered
      ? `${offered.name} · ${offered.styleNo}`
      : myStock[0]
        ? `${myStock[0].name} · ${myStock[0].styleNo}`
        : "To be confirmed";
    const newReq = {
      id: `REQ-${2100 + requests.length}`,
      requester: "Me",
      requestedItem: `${requestTarget.name} · ${requestTarget.styleNo}`,
      offeredItem: offeredText,
      status: "Pending",
      date: "Today",
      note: note || "",
    };
    setRequests((r) => [newReq, ...r]);
    setRequestTarget(null);
    setConfirmSwap(null);
    showToast("Exchange request submitted for brand review.");
    setView("requests");
  };

  const updateRequestStatus = (id, status) => {
    setRequests((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    showToast(
      status === "Approved"
        ? "Exchange approved and shared with both retailers."
        : "Exchange request rejected."
    );
  };

  const handleDrop = (theirs) => {
    if (!draggedItem) return;
    setConfirmSwap({ mine: draggedItem, theirs });
    setDraggedItem(null);
    setDropTarget(null);
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "marketplace", label: "Marketplace", icon: Store },
    { id: "requests", label: "My Requests", icon: ListChecks },
    { id: "admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <div
      className="min-h-screen text-stone-900"
      style={{
        backgroundColor: "#F6F2EA",
        fontFamily: "'DM Sans', ui-sans-serif, system-ui, -apple-system, sans-serif",
      }}
    >
      <div className="h-px w-full bg-stone-900/10" />

      <header className="mx-auto max-w-7xl px-5 pt-6 pb-4 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <EverAustraliaLogo />
          <div className="flex items-center gap-2">
            <LiveIndicator />
            <button
              onClick={() => setShowAddStock(true)}
              className="hidden items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800 sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              Upload Inventory
            </button>
          </div>
        </div>

        <nav className="mt-6 flex flex-wrap items-center gap-1 border-b border-stone-900/10">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = view === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setView(t.id)}
                className={cls(
                  "relative flex items-center gap-2 px-3 py-3 text-sm transition sm:px-4",
                  active
                    ? "text-stone-900"
                    : "text-stone-500 hover:text-stone-800"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
                {active && (
                  <span className="absolute inset-x-2 -bottom-px h-px bg-stone-900" />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        {view === "dashboard" && (
          <Dashboard
            onAddStock={() => setShowAddStock(true)}
            onBrowse={() => setView("marketplace")}
            inventory={inventory}
            myStock={myStock}
            requests={requests}
            rankedInventory={rankedInventory}
            onSelectRankedItem={setRankingTarget}
          />
        )}
        {view === "marketplace" && (
          <Marketplace
            inventory={inventory}
            myStock={myStock}
            onRequest={(item) => setRequestTarget(item)}
            onAddStock={() => setShowAddStock(true)}
            draggedItem={draggedItem}
            setDraggedItem={setDraggedItem}
            dropTarget={dropTarget}
            setDropTarget={setDropTarget}
            onDrop={handleDrop}
            rankedInventory={rankedInventory}
            onSelectRankedItem={setRankingTarget}
          />
        )}
        {view === "requests" && (
          <MyRequests
            requests={requests.filter((r) => r.requester === "Me")}
            onBrowse={() => setView("marketplace")}
          />
        )}
        {view === "admin" && (
          <AdminPanel
            requests={requests}
            onApprove={(id) => updateRequestStatus(id, "Approved")}
            onReject={(id) => updateRequestStatus(id, "Rejected")}
          />
        )}
      </main>

      {showAddStock && (
        <AddStockModal
          onClose={() => setShowAddStock(false)}
          onSubmit={handleAddStock}
        />
      )}
      {requestTarget && !confirmSwap && (
        <RequestModal
          item={requestTarget}
          myStock={myStock}
          onClose={() => setRequestTarget(null)}
          onSubmit={handleRequest}
        />
      )}
      {rankingTarget && (
        <RankingDetailModal
          item={rankingTarget}
          onClose={() => setRankingTarget(null)}
          onRequest={openRequestForItem}
        />
      )}
      {confirmSwap && (
        <SwapConfirmModal
          mine={confirmSwap.mine}
          theirs={confirmSwap.theirs}
          onClose={() => setConfirmSwap(null)}
          onSubmit={(note) => {
            setRequestTarget(confirmSwap.theirs);
            setTimeout(() => handleRequest(note, confirmSwap.mine), 0);
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm text-[#F6F2EA] shadow-lg">
          {toast}
        </div>
      )}

      <button
        onClick={() => setShowAddStock(true)}
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-3 text-sm font-medium text-[#F6F2EA] shadow-lg sm:hidden"
      >
        <Plus className="h-4 w-4" />
        Upload Inventory
      </button>
    </div>
  );
}

function EverAustraliaLogo() {
  return (
    <img
      src="/ever-australia-logo.svg"
      alt="Ever Australia Brands"
      className="h-auto w-[220px] sm:w-[340px]"
    />
  );
}

function LiveIndicator() {
  return (
    <div className="hidden items-center gap-1.5 rounded-full border border-stone-900/10 bg-white px-3 py-1.5 text-[11px] text-stone-600 sm:inline-flex">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      <span className="uppercase tracking-wider">Live ranking</span>
    </div>
  );
}

function Dashboard({
  onAddStock,
  onBrowse,
  inventory,
  myStock,
  requests,
  rankedInventory,
  onSelectRankedItem,
}) {
  const stats = [
    { label: "Listed inventory", value: inventory.length + myStock.length },
    { label: "My uploads", value: myStock.length },
    {
      label: "Pending requests",
      value: requests.filter((r) => r.status === "Pending").length,
    },
  ];

  return (
    <div className="pt-8 sm:pt-12">
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">
            B2B inventory exchange
          </div>
          <h1
            className="mt-3 text-4xl leading-[1.05] text-stone-900 sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
          >
            Move excess inventory,
            <br />
            <span className="italic text-[#9C4A2A]">with more control.</span>
          </h1>
          <p className="mt-5 max-w-xl leading-relaxed text-stone-600">
            Upload slow-moving stock, browse partner inventory, and submit
            exchange requests through a clean review flow for wholesale teams.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={onAddStock}
              className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800"
            >
              <Plus className="h-4 w-4" />
              Upload Inventory
            </button>
            <button
              onClick={onBrowse}
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 transition hover:border-stone-900"
            >
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-stone-900/10 bg-white/70 p-6 backdrop-blur">
            <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">
              Snapshot
            </div>
            <div className="mt-5 grid grid-cols-3 divide-x divide-stone-900/10">
              {stats.map((s) => (
                <div key={s.label} className="px-3 first:pl-0 last:pr-0">
                  <div
                    className="text-3xl text-stone-900"
                    style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
                  >
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs leading-tight text-stone-500">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-stone-700" />
              <span>
                The live panel ranks uploaded products by quantity so buyers can
                quickly spot larger swap opportunities.
              </span>
            </div>
          </div>

          <LiveRankingPanel
            items={rankedInventory}
            onSelectItem={onSelectRankedItem}
          />
        </div>
      </div>

      <section className="mt-16 sm:mt-20">
        <div className="mb-6">
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">
            Workflow
          </div>
          <h2
            className="mt-2 text-2xl text-stone-900 sm:text-3xl"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
          >
            Three steps to start exchanging.
          </h2>
        </div>

        <div className="relative grid gap-4 sm:gap-5 md:grid-cols-3">
          {[
            {
              n: "01",
              icon: Package,
              title: "Upload inventory",
              body: "Add your excess styles and quantities in a few fields.",
            },
            {
              n: "02",
              icon: Search,
              title: "Review live ranking",
              body: "Open the highest-volume listings and check retailer details.",
            },
            {
              n: "03",
              icon: Repeat,
              title: "Submit exchange request",
              body: "Choose your offer and send it into the approval queue.",
            },
          ].map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.n}
                className="relative rounded-2xl border border-stone-900/10 bg-white p-6 transition hover:border-stone-900/30"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[11px] tracking-[0.3em] text-stone-400"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {step.n}
                  </span>
                  <Icon className="h-4 w-4 text-stone-500" />
                </div>
                <h3
                  className="mt-6 text-xl text-stone-900"
                  style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
                >
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {step.body}
                </p>
                {i < 2 && (
                  <ArrowRight className="absolute top-1/2 -right-3 hidden h-4 w-4 -translate-y-1/2 bg-[#F6F2EA] px-0.5 text-stone-400 md:block" />
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function LiveRankingPanel({ items, onSelectItem }) {
  return (
    <div className="rounded-2xl border border-stone-900/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-stone-700" />
          <div className="text-sm font-medium text-stone-900">
            Live inventory ranking
          </div>
        </div>
        <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">
          By quantity
        </span>
      </div>
      <ul className="mt-4 space-y-2">
        {items.slice(0, 6).map((item, index) => (
          <li key={item.id}>
            <button
              onClick={() => onSelectItem(item)}
              className="flex w-full items-center gap-3 rounded-xl border border-stone-200 px-3 py-3 text-left transition hover:border-stone-900/30 hover:bg-stone-50"
            >
              <div
                className={cls(
                  "flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-semibold",
                  index === 0
                    ? "bg-[#9C4A2A] text-white"
                    : "bg-stone-100 text-stone-700"
                )}
              >
                #{index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-stone-900">
                  {item.name}
                </div>
                <div className="mt-0.5 truncate text-xs text-stone-500">
                  {item.retailer} · {item.styleNo}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-stone-900">
                  {item.quantity}
                </div>
                <div className="text-[11px] text-stone-400">pairs</div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Marketplace({
  inventory,
  myStock,
  onRequest,
  onAddStock,
  draggedItem,
  setDraggedItem,
  dropTarget,
  setDropTarget,
  onDrop,
  rankedInventory,
  onSelectRankedItem,
}) {
  if (inventory.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No inventory listed yet"
        body="Be the first to upload available stock."
        cta={{ label: "Upload Inventory", onClick: onAddStock }}
      />
    );
  }
  const isDragging = draggedItem !== null;

  return (
    <div className="pt-8 sm:pt-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">
            Available stock
          </div>
          <h2
            className="mt-2 text-2xl text-stone-900 sm:text-3xl"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
          >
            Marketplace
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Drag one of your cards onto another listing to create a quick
            exchange request, or open a ranked item from the live panel.
          </p>
        </div>
        <div className="text-sm text-stone-500">{inventory.length} listings</div>
      </div>

      <MyStockTray
        myStock={myStock}
        onAddStock={onAddStock}
        draggedItem={draggedItem}
        setDraggedItem={setDraggedItem}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {inventory.map((item) => (
            <MarketCard
              key={item.id}
              item={item}
              onRequest={onRequest}
              isDragging={isDragging}
              isDropTarget={dropTarget === item.id}
              onDragOver={(e) => {
                if (!isDragging) return;
                e.preventDefault();
                setDropTarget(item.id);
              }}
              onDragLeave={() => setDropTarget(null)}
              onDrop={(e) => {
                e.preventDefault();
                onDrop(item);
              }}
            />
          ))}
        </div>

        <div className="xl:sticky xl:top-6">
          <LiveRankingPanel
            items={rankedInventory}
            onSelectItem={onSelectRankedItem}
          />
        </div>
      </div>
    </div>
  );
}

function MyStockTray({ myStock, onAddStock, draggedItem, setDraggedItem }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-stone-400 bg-white/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-stone-500" />
          <div className="text-sm font-medium text-stone-900">My uploaded stock</div>
          <span className="text-xs text-stone-500">
            Drag onto another card to request a swap
          </span>
        </div>
        <button
          onClick={onAddStock}
          className="text-xs font-medium text-stone-700 hover:text-stone-900"
        >
          + Add
        </button>
      </div>
      {myStock.length === 0 ? (
        <div className="py-3 text-sm text-stone-500">
          Upload your stock first to use drag-and-drop exchange requests.
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {myStock.map((m) => (
            <div
              key={m.id}
              draggable
              onDragStart={() => setDraggedItem(m)}
              onDragEnd={() => setDraggedItem(null)}
              className={cls(
                "w-56 flex-none cursor-grab rounded-xl border bg-white p-3 transition active:cursor-grabbing",
                draggedItem?.id === m.id
                  ? "scale-95 border-stone-900 opacity-50"
                  : "border-stone-200 hover:border-stone-900/40"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.2em] text-stone-400">
                  {m.styleNo}
                </span>
                <GripVertical className="h-3.5 w-3.5 text-stone-400" />
              </div>
              <div
                className="mt-1.5 truncate text-sm text-stone-900"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
              >
                {m.name}
              </div>
              <div className="mt-1 truncate text-xs text-stone-500">
                {m.size} · {m.quantity} pairs
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MarketCard({
  item,
  onRequest,
  isDragging,
  isDropTarget,
  onDragOver,
  onDragLeave,
  onDrop,
}) {
  return (
    <article
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cls(
        "group relative flex flex-col rounded-2xl border bg-white p-5 transition",
        isDropTarget
          ? "ring-4 -translate-y-0.5 border-[#9C4A2A] ring-[#9C4A2A]/15"
          : isDragging
            ? "border-dashed border-stone-900/30"
            : "border-stone-900/10 hover:border-stone-900/30 hover:shadow-sm"
      )}
    >
      {isDropTarget && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#9C4A2A] px-3 py-1 text-[11px] font-medium text-white shadow">
          Drop to request exchange
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
          <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
          {item.retailer}
        </span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">
          {item.styleNo}
        </span>
      </div>
      <h3
        className="mt-4 text-xl leading-tight text-stone-900"
        style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
      >
        {item.name}
      </h3>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <Field label="Size" value={item.size} />
        <Field label="Color" value={item.colour} />
        <Field label="Quantity" value={`${item.quantity} pairs`} />
        <Field label="Condition" value={item.condition} />
      </dl>
      {item.preferred && (
        <div className="mt-4 rounded-lg bg-stone-50 p-3 text-xs text-stone-600">
          <span className="text-stone-500">Preferred exchange: </span>
          <span className="text-stone-800">{item.preferred}</span>
        </div>
      )}
      <button
        onClick={() => onRequest(item)}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800"
      >
        Request Exchange
        <ArrowRight className="h-4 w-4" />
      </button>
    </article>
  );
}

function MyRequests({ requests, onBrowse }) {
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No requests yet"
        body="Start with a listing from the marketplace."
        cta={{ label: "Browse Marketplace", onClick: onBrowse }}
      />
    );
  }
  return (
    <div className="pt-8 sm:pt-10">
      <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">
        My activity
      </div>
      <h2
        className="mt-2 text-2xl text-stone-900 sm:text-3xl"
        style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
      >
        My requests
      </h2>
      <div className="mt-6 overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
        <ul className="divide-y divide-stone-900/10">
          {requests.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-400">
                  <span>{r.id}</span>
                  <span>·</span>
                  <span>{r.date}</span>
                </div>
                <div
                  className="mt-1 truncate text-lg text-stone-900"
                  style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
                >
                  {r.requestedItem}
                </div>
                <div className="mt-1 truncate text-sm text-stone-500">
                  Offered: {r.offeredItem}
                </div>
              </div>
              <StatusBadge status={r.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AdminPanel({ requests, onApprove, onReject }) {
  const pending = requests.filter((r) => r.status === "Pending");
  const decided = requests.filter((r) => r.status !== "Pending");
  return (
    <div className="pt-8 sm:pt-10">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-stone-500">
        <ShieldCheck className="h-3.5 w-3.5" />
        Brand team view
      </div>
      <h2
        className="mt-2 text-2xl text-stone-900 sm:text-3xl"
        style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
      >
        Approval queue
      </h2>
      <p className="mt-2 max-w-xl text-sm text-stone-600">
        Review pending exchange requests and decide whether the swap should move
        forward.
      </p>

      <div className="mt-7">
        <div className="mb-3 text-xs uppercase tracking-[0.2em] text-stone-500">
          Pending · {pending.length}
        </div>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            No requests waiting for review.
          </div>
        ) : (
          <ul className="space-y-3">
            {pending.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-stone-900/10 bg-white p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3 sm:gap-6">
                    <Stat label="Requester" value={r.requester} />
                    <Stat label="Requested item" value={r.requestedItem} />
                    <Stat label="Offered item" value={r.offeredItem} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onReject(r.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-rose-400 hover:text-rose-700"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                    <button
                      onClick={() => onApprove(r.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {decided.length > 0 && (
        <div className="mt-10">
          <div className="mb-3 text-xs uppercase tracking-[0.2em] text-stone-500">
            Recent decisions
          </div>
          <div className="overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
            <ul className="divide-y divide-stone-900/10">
              {decided.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between p-4 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate text-stone-900">{r.requestedItem}</div>
                    <div className="truncate text-xs text-stone-500">
                      {r.requester} · Offered {r.offeredItem}
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function AddStockModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    styleNo: "",
    name: "",
    size: "",
    colour: "",
    quantity: "",
    condition: "New, boxed",
    preferred: "",
    notes: "",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.styleNo && form.name && form.size && form.quantity;

  return (
    <ModalShell
      title="Upload inventory"
      subtitle="Add the styles you want to exchange. Required fields are marked."
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Style number *"
          value={form.styleNo}
          onChange={(v) => set("styleNo", v)}
          placeholder="e.g. FW-2419"
        />
        <Input
          label="Product name *"
          value={form.name}
          onChange={(v) => set("name", v)}
          placeholder="e.g. Aspen Trail Runner"
        />
        <Input
          label="Size *"
          value={form.size}
          onChange={(v) => set("size", v)}
          placeholder="e.g. EU 41-45"
        />
        <Input
          label="Color"
          value={form.colour}
          onChange={(v) => set("colour", v)}
          placeholder="e.g. Sand / Bone"
        />
        <Input
          label="Quantity *"
          type="number"
          value={form.quantity}
          onChange={(v) => set("quantity", v)}
          placeholder="e.g. 24"
        />
        <Select
          label="Condition"
          value={form.condition}
          onChange={(v) => set("condition", v)}
          options={[
            "New, boxed",
            "New, no box",
            "Customer return, unworn",
            "B-grade",
          ]}
        />
        <div className="sm:col-span-2">
          <Input
            label="Preferred exchange"
            value={form.preferred}
            onChange={(v) => set("preferred", v)}
            placeholder="e.g. Loafers or Chelsea boots"
          />
        </div>
        <div className="sm:col-span-2">
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(v) => set("notes", v)}
            placeholder="Anything helpful for the brand team"
          />
        </div>
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900"
        >
          Cancel
        </button>
        <button
          disabled={!valid}
          onClick={() => onSubmit(form)}
          className={cls(
            "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
            valid
              ? "bg-stone-900 text-[#F6F2EA] hover:bg-stone-800"
              : "cursor-not-allowed bg-stone-200 text-stone-400"
          )}
        >
          Upload
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function RequestModal({ item, myStock, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(myStock[0] || null);
  const canSubmit = myStock.length > 0 && selectedOffer;
  return (
    <ModalShell
      title="Request exchange"
      subtitle="Choose one of your items and send the request to the approval queue."
      onClose={onClose}
    >
      <div className="rounded-xl border border-stone-900/10 bg-stone-50 p-4">
        <div className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
          Requested item
        </div>
        <div
          className="mt-1 text-lg text-stone-900"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
        >
          {item.name}
        </div>
        <div className="mt-1 text-sm text-stone-600">
          {item.retailer} · {item.styleNo} · {item.size} · {item.quantity} pairs
        </div>
      </div>
      {myStock.length > 0 ? (
        <div className="mt-4">
          <div className="mb-2 text-xs font-medium text-stone-600">
            Choose your offer
          </div>
          <div className="space-y-2">
            {myStock.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedOffer(m)}
                className={cls(
                  "w-full rounded-lg border p-3 text-left transition",
                  selectedOffer?.id === m.id
                    ? "border-stone-900 bg-stone-900/5"
                    : "border-stone-200 hover:border-stone-400"
                )}
              >
                <div className="text-sm font-medium text-stone-900">
                  {m.name} <span className="text-stone-400">·</span> {m.styleNo}
                </div>
                <div className="mt-0.5 text-xs text-stone-500">
                  {m.size} · {m.quantity} pairs
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600">
          Upload your own inventory first so you can select an item to offer.
        </div>
      )}
      <div className="mt-4 flex items-center gap-3 text-sm text-stone-600">
        <Clock className="h-4 w-4 flex-none" />
        The request moves into <span className="font-medium text-stone-900">Pending</span>
        immediately after submission.
      </div>
      <div className="mt-5">
        <Textarea
          label="Message to the brand team (optional)"
          value={note}
          onChange={setNote}
          placeholder="e.g. Ready to ship immediately."
        />
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900"
        >
          Cancel
        </button>
        <button
          disabled={!canSubmit}
          onClick={() => onSubmit(note, selectedOffer)}
          className={cls(
            "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
            canSubmit
              ? "bg-stone-900 text-[#F6F2EA] hover:bg-stone-800"
              : "cursor-not-allowed bg-stone-200 text-stone-400"
          )}
        >
          Submit Request
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function RankingDetailModal({ item, onClose, onRequest }) {
  const isMine = item.retailer === "My Store";
  return (
    <ModalShell
      title="Live ranked listing"
      subtitle="View the retailer, quantity, and product details before requesting an exchange."
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <InfoTile icon={Building2} label="Retailer" value={item.retailer} />
        <InfoTile icon={Boxes} label="Quantity" value={`${item.quantity} pairs`} />
        <InfoTile icon={Hash} label="Style number" value={item.styleNo} />
        <InfoTile icon={Package} label="Condition" value={item.condition} />
      </div>

      <div className="mt-5 rounded-xl border border-stone-900/10 bg-stone-50 p-4">
        <div className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
          Product
        </div>
        <div
          className="mt-1 text-xl text-stone-900"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
        >
          {item.name}
        </div>
        <div className="mt-2 text-sm text-stone-600">
          Size: {item.size}
        </div>
        <div className="mt-1 text-sm text-stone-600">
          Color: {item.colour || "Not provided"}
        </div>
        {item.preferred && (
          <div className="mt-3 text-sm text-stone-600">
            Preferred exchange:{" "}
            <span className="font-medium text-stone-900">{item.preferred}</span>
          </div>
        )}
        {item.notes && (
          <div className="mt-2 text-sm text-stone-600">
            Notes: {item.notes}
          </div>
        )}
      </div>

      <div className="mt-7 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900"
        >
          Close
        </button>
        <button
          disabled={isMine}
          onClick={() => onRequest(item)}
          className={cls(
            "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
            isMine
              ? "cursor-not-allowed bg-stone-200 text-stone-400"
              : "bg-stone-900 text-[#F6F2EA] hover:bg-stone-800"
          )}
        >
          {isMine ? "Your listing" : "Request Exchange"}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-stone-900/10 bg-white p-4">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-2 text-sm font-medium text-stone-900">{value}</div>
    </div>
  );
}

function SwapConfirmModal({ mine, theirs, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  return (
    <ModalShell
      title="Confirm exchange match"
      subtitle="You are about to submit this drag-and-drop match to the approval queue."
      onClose={onClose}
    >
      <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <SwapCard label="Your offer" item={mine} tone="stone" />
        <div className="flex justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#9C4A2A] text-white">
            <Repeat className="h-4 w-4" />
          </div>
        </div>
        <SwapCard label="Requested item" item={theirs} tone="amber" />
      </div>
      <div className="mt-5">
        <Textarea
          label="Message (optional)"
          value={note}
          onChange={setNote}
          placeholder="e.g. Ready to dispatch this week."
        />
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900"
        >
          Cancel
        </button>
        <button
          onClick={() => onSubmit(note)}
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800"
        >
          Submit Exchange Request
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function SwapCard({ label, item, tone }) {
  const ring =
    tone === "amber" ? "ring-[#9C4A2A]/30 bg-[#9C4A2A]/5" : "ring-stone-200 bg-stone-50";
  return (
    <div className={cls("rounded-xl p-4 ring-1", ring)}>
      <div className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
        {label}
      </div>
      <div
        className="mt-1 text-base text-stone-900"
        style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
      >
        {item.name}
      </div>
      <div className="mt-0.5 text-xs text-stone-600">
        {item.styleNo} · {item.size}
      </div>
      <div className="mt-1 text-xs text-stone-500">{item.quantity} pairs</div>
    </div>
  );
}

function ModalShell({ title, subtitle, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-[#F6F2EA] shadow-2xl ring-1 ring-stone-900/10 sm:mx-4 sm:max-w-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-900/10 px-6 py-5">
          <div>
            <h3
              className="text-xl text-stone-900"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
            >
              {title}
            </h3>
            {subtitle && <p className="mt-1 text-sm text-stone-600">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-500 transition hover:bg-stone-200 hover:text-stone-900"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
      />
    </label>
  );
}

function Textarea({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-600">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="mt-1.5 w-full resize-none rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
      />
    </label>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.15em] text-stone-400">
        {label}
      </dt>
      <dd className="mt-0.5 text-stone-900">{value || "Not provided"}</dd>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-[0.2em] text-stone-400">
        {label}
      </div>
      <div className="mt-0.5 truncate text-sm text-stone-900">{value}</div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, body, cta }) {
  return (
    <div className="pt-16 sm:pt-24">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-stone-900/10 bg-white">
          <Icon className="h-5 w-5 text-stone-600" />
        </div>
        <h3
          className="mt-5 text-2xl text-stone-900"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}
        >
          {title}
        </h3>
        <p className="mt-2 text-sm text-stone-600">{body}</p>
        {cta && (
          <button
            onClick={cta.onClick}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] transition hover:bg-stone-800"
          >
            {cta.label}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
