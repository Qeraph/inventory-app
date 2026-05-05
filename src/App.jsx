import React, { useState, useEffect } from "react";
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
  Activity,
  GripVertical,
  Sparkles,
} from "lucide-react";

/**
 * ATELIER · Exchange
 * B2B 재고 교환 플랫폼 프로토타입 (도매 패션/슈즈 브랜드용)
 *
 * 핵심 흐름: 재고 등록 → 마켓 둘러보기 → 교환 요청 → 승인 대기
 * 추가 기능: 실시간 활동 피드, 드래그앤드롭 교환 요청
 */

const SEED_INVENTORY = [
  { id: "INV-1042", retailer: "Anonymous Retailer", styleNo: "FW-2419", name: "Aspen Trail Runner", size: "EU 41–45 (전 사이즈)", colour: "Sand / Bone", quantity: 24, condition: "신품, 박스 포함", preferred: "로퍼 또는 첼시 부츠", notes: "시즌 종료 잉여 재고" },
  { id: "INV-1043", retailer: "Anonymous Retailer", styleNo: "MX-3308", name: "Marlowe Penny Loafer", size: "EU 38–42", colour: "Espresso", quantity: 12, condition: "신품, 박스 없음", preferred: "남성용 스니커즈", notes: "박스 분실, 제품 상태는 새것" },
  { id: "INV-1044", retailer: "Anonymous Retailer", styleNo: "BR-1190", name: "Bronson Chelsea Boot", size: "EU 42–44", colour: "Onyx", quantity: 8, condition: "신품, 박스 포함", preferred: "모두 환영", notes: "지역 내 판매 부진" },
  { id: "INV-1045", retailer: "Anonymous Retailer", styleNo: "DP-2207", name: "Daphne Ballet Flat", size: "EU 36–40", colour: "Bone", quantity: 18, condition: "고객 반품, 미착용", preferred: "블랙 발레 플랫", notes: "전수 검수 완료" },
];

const SEED_REQUESTS = [
  { id: "REQ-2031", requester: "나", requestedItem: "Cypress Low Sneaker · CY-4401", offeredItem: "Aspen Trail Runner · FW-2419", status: "Approved", date: "4월 28일" },
  { id: "REQ-2030", requester: "Anonymous Retailer", requestedItem: "Marlowe Penny Loafer · MX-3308", offeredItem: "Bronson Chelsea Boot · BR-1190", status: "Pending", date: "5월 2일" },
];

const SEED_ACTIVITY = [
  { id: "A1", type: "list", text: "어떤 리테일러가 Daphne Ballet Flat 18족을 등록했습니다", time: "방금 전", tone: "neutral" },
  { id: "A2", type: "request", text: "Bronson Chelsea Boot 교환 요청이 들어왔습니다", time: "2분 전", tone: "amber" },
  { id: "A3", type: "approved", text: "Aspen Trail Runner 교환이 성사되었습니다", time: "12분 전", tone: "emerald" },
  { id: "A4", type: "list", text: "Marlowe Penny Loafer 12족 신규 등록", time: "27분 전", tone: "neutral" },
];

const ACTIVITY_TEMPLATES = [
  "{item} 교환 요청이 접수되었습니다",
  "어떤 리테일러가 {item} 신규 재고를 등록했습니다",
  "{item} 교환이 브랜드팀 승인을 받았습니다",
  "{item} 관련 새로운 매칭 후보가 추가되었습니다",
];
const ACTIVITY_ITEMS = ["Aspen Trail Runner", "Marlowe Penny Loafer", "Bronson Chelsea Boot", "Daphne Ballet Flat", "Cypress Low Sneaker", "Halden Derby"];

const cls = (...xs) => xs.filter(Boolean).join(" ");

const StatusBadge = ({ status }) => {
  const map = {
    Pending: "bg-amber-50 text-amber-800 ring-amber-200",
    Approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    Rejected: "bg-rose-50 text-rose-800 ring-rose-200",
  };
  const label = { Pending: "승인 대기", Approved: "승인됨", Rejected: "거절됨" };
  return (
    <span className={cls("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset", map[status])}>
      <span className={cls("h-1.5 w-1.5 rounded-full", status === "Pending" && "bg-amber-500 animate-pulse", status === "Approved" && "bg-emerald-500", status === "Rejected" && "bg-rose-500")} />
      {label[status]}
    </span>
  );
};

export default function AtelierExchange() {
  const [view, setView] = useState("dashboard");
  const [inventory] = useState(SEED_INVENTORY);
  const [requests, setRequests] = useState(SEED_REQUESTS);
  const [activity, setActivity] = useState(SEED_ACTIVITY);
  const [showAddStock, setShowAddStock] = useState(false);
  const [requestTarget, setRequestTarget] = useState(null);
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
    link.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);

  // 실시간 활동 피드 시뮬레이터 — 실제 환경에서는 WebSocket / SSE / n8n 폴링으로 교체
  useEffect(() => {
    const interval = setInterval(() => {
      const tpl = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
      const item = ACTIVITY_ITEMS[Math.floor(Math.random() * ACTIVITY_ITEMS.length)];
      const tones = ["neutral", "neutral", "amber", "emerald"];
      const tone = tones[Math.floor(Math.random() * tones.length)];
      const newEntry = {
        id: `A${Date.now()}`,
        type: tone === "emerald" ? "approved" : tone === "amber" ? "request" : "list",
        text: tpl.replace("{item}", item),
        time: "방금 전",
        tone,
      };
      setActivity((a) => [newEntry, ...a].slice(0, 8));
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddStock = (item) => {
    const newItem = { ...item, id: `INV-${1100 + inventory.length + myStock.length}`, retailer: "나", quantity: Number(item.quantity) || 1 };
    setMyStock((s) => [newItem, ...s]);
    setShowAddStock(false);
    showToast("재고가 등록되었습니다. 다른 리테일러에게 노출됩니다.");
    setActivity((a) => [{ id: `A${Date.now()}`, type: "list", text: `내 재고 등록 — ${newItem.name}`, time: "방금 전", tone: "neutral" }, ...a].slice(0, 8));
    setView("marketplace");
  };

  const handleRequest = (note, offered) => {
    if (!requestTarget) return;
    const offeredText = offered
      ? `${offered.name} · ${offered.styleNo}`
      : myStock[0]
      ? `${myStock[0].name} · ${myStock[0].styleNo}`
      : "내 재고 중에서";
    const newReq = {
      id: `REQ-${2100 + requests.length}`,
      requester: "나",
      requestedItem: `${requestTarget.name} · ${requestTarget.styleNo}`,
      offeredItem: offeredText,
      status: "Pending",
      date: "오늘",
      note: note || "",
    };
    setRequests((r) => [newReq, ...r]);
    setActivity((a) => [{ id: `A${Date.now()}`, type: "request", text: `${requestTarget.name} 교환 요청 제출됨`, time: "방금 전", tone: "amber" }, ...a].slice(0, 8));
    setRequestTarget(null);
    setConfirmSwap(null);
    showToast("요청이 제출되었습니다. 브랜드팀 검토 중입니다.");
    setView("requests");
  };

  const updateRequestStatus = (id, status) => {
    const req = requests.find((r) => r.id === id);
    setRequests((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    showToast(status === "Approved" ? "교환이 승인되었습니다 — 양측에 통보 완료." : "요청이 거절되었습니다.");
    if (req) {
      setActivity((a) => [
        { id: `A${Date.now()}`, type: status === "Approved" ? "approved" : "rejected", text: `${req.requestedItem.split(" · ")[0]} 교환 ${status === "Approved" ? "승인됨" : "거절됨"}`, time: "방금 전", tone: status === "Approved" ? "emerald" : "rose" },
        ...a,
      ].slice(0, 8));
    }
  };

  const handleDrop = (theirs) => {
    if (!draggedItem) return;
    setConfirmSwap({ mine: draggedItem, theirs });
    setDraggedItem(null);
    setDropTarget(null);
  };

  const tabs = [
    { id: "dashboard", label: "대시보드", icon: LayoutDashboard },
    { id: "marketplace", label: "마켓플레이스", icon: Store },
    { id: "requests", label: "내 요청", icon: ListChecks },
    { id: "admin", label: "관리자", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen text-stone-900" style={{ backgroundColor: "#F6F2EA", fontFamily: "'DM Sans', ui-sans-serif, system-ui, -apple-system, sans-serif" }}>
      <div className="h-px w-full bg-stone-900/10" />

      <header className="mx-auto max-w-7xl px-5 sm:px-8 pt-6 pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-stone-900 text-[#F6F2EA]">
              <Repeat className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] tracking-[0.18em] text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>ATELIER</div>
              <div className="text-[11px] tracking-[0.3em] text-stone-500 uppercase">Exchange</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LiveIndicator />
            <button onClick={() => setShowAddStock(true)} className="hidden sm:inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition">
              <Plus className="h-4 w-4" />재고 등록
            </button>
          </div>
        </div>

        <nav className="mt-6 flex flex-wrap items-center gap-1 border-b border-stone-900/10">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = view === t.id;
            return (
              <button key={t.id} onClick={() => setView(t.id)} className={cls("relative flex items-center gap-2 px-3 sm:px-4 py-3 text-sm transition", active ? "text-stone-900" : "text-stone-500 hover:text-stone-800")}>
                <Icon className="h-4 w-4" />
                {t.label}
                {active && <span className="absolute inset-x-2 -bottom-px h-px bg-stone-900" />}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 sm:px-8 pb-24">
        {view === "dashboard" && <Dashboard onAddStock={() => setShowAddStock(true)} onBrowse={() => setView("marketplace")} inventory={inventory} myStock={myStock} requests={requests} activity={activity} />}
        {view === "marketplace" && <Marketplace inventory={inventory} myStock={myStock} onRequest={(item) => setRequestTarget(item)} onAddStock={() => setShowAddStock(true)} draggedItem={draggedItem} setDraggedItem={setDraggedItem} dropTarget={dropTarget} setDropTarget={setDropTarget} onDrop={handleDrop} activity={activity} />}
        {view === "requests" && <MyRequests requests={requests.filter((r) => r.requester === "나")} onBrowse={() => setView("marketplace")} />}
        {view === "admin" && <AdminPanel requests={requests} onApprove={(id) => updateRequestStatus(id, "Approved")} onReject={(id) => updateRequestStatus(id, "Rejected")} />}
      </main>

      {showAddStock && <AddStockModal onClose={() => setShowAddStock(false)} onSubmit={handleAddStock} />}
      {requestTarget && !confirmSwap && <RequestModal item={requestTarget} myStock={myStock} onClose={() => setRequestTarget(null)} onSubmit={handleRequest} />}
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

      {toast && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm text-[#F6F2EA] shadow-lg">{toast}</div>}

      <button onClick={() => setShowAddStock(true)} className="sm:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-3 text-sm font-medium text-[#F6F2EA] shadow-lg">
        <Plus className="h-4 w-4" /> 재고 등록
      </button>
    </div>
  );
}

function LiveIndicator() {
  return (
    <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-stone-900/10 bg-white px-3 py-1.5 text-[11px] text-stone-600">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
      </span>
      <span className="tracking-wider uppercase">실시간</span>
    </div>
  );
}

function Dashboard({ onAddStock, onBrowse, inventory, myStock, requests, activity }) {
  const stats = [
    { label: "등록된 재고", value: inventory.length + myStock.length },
    { label: "내 등록", value: myStock.length },
    { label: "진행 중인 요청", value: requests.filter((r) => r.status === "Pending").length },
  ];

  return (
    <div className="pt-8 sm:pt-12">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
        <div className="lg:col-span-7">
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">도매 파트너 포털</div>
          <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>
            잉여 재고를,<br />
            <span className="italic text-[#9C4A2A]">우아하게 처리하세요.</span>
          </h1>
          <p className="mt-5 max-w-xl text-stone-600 leading-relaxed">처리하고 싶은 재고를 등록하고, 다른 리테일러의 재고를 둘러보고, 교환을 요청하세요. 브랜드팀이 모든 거래를 중개하며 — 신원은 비공개로 유지됩니다.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button onClick={onAddStock} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition"><Plus className="h-4 w-4" />재고 등록</button>
            <button onClick={onBrowse} className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:border-stone-900 transition">마켓플레이스 둘러보기<ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-stone-900/10 bg-white/70 backdrop-blur p-6">
            <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">한눈에 보기</div>
            <div className="mt-5 grid grid-cols-3 divide-x divide-stone-900/10">
              {stats.map((s) => (
                <div key={s.label} className="px-3 first:pl-0 last:pr-0">
                  <div className="text-3xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>{s.value}</div>
                  <div className="mt-1 text-xs text-stone-500 leading-tight">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-stone-50 p-4 text-sm text-stone-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-stone-700" />
              <span>모든 등록 재고는 <span className="font-medium text-stone-900">다른 리테일러에게 익명</span>으로 표시됩니다. 브랜드팀이 소개와 물류를 처리합니다.</span>
            </div>
          </div>

          <ActivityFeed activity={activity} />
        </div>
      </div>

      <section className="mt-16 sm:mt-20">
        <div className="mb-6">
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">진행 방식</div>
          <h2 className="mt-2 text-2xl sm:text-3xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>세 단계가 전부입니다.</h2>
        </div>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-3 relative">
          {[
            { n: "01", icon: Package, title: "재고 등록", body: "처리하고 싶은 SKU를 입력하세요. 한 항목당 몇 초면 충분합니다." },
            { n: "02", icon: Search, title: "매칭 찾기", body: "다른 리테일러가 익명으로 등록한 재고를 둘러보세요." },
            { n: "03", icon: Repeat, title: "교환 요청", body: "브랜드팀이 중개합니다. 즉시 ‘승인 대기' 상태로 전환됩니다." },
          ].map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.n} className="relative rounded-2xl border border-stone-900/10 bg-white p-6 hover:border-stone-900/30 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.3em] text-stone-400" style={{ fontFamily: "'Fraunces', serif" }}>{step.n}</span>
                  <Icon className="h-4 w-4 text-stone-500" />
                </div>
                <h3 className="mt-6 text-xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{step.title}</h3>
                <p className="mt-2 text-sm text-stone-600 leading-relaxed">{step.body}</p>
                {i < 2 && <ArrowRight className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 bg-[#F6F2EA] px-0.5" />}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ActivityFeed({ activity }) {
  const toneMap = {
    neutral: "bg-stone-100 text-stone-600",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
  };
  const iconMap = { list: Package, request: Repeat, approved: Check, rejected: X };
  return (
    <div className="rounded-2xl border border-stone-900/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-stone-700" />
          <div className="text-sm font-medium text-stone-900">실시간 활동</div>
        </div>
        <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">LIVE</span>
      </div>
      <ul className="mt-4 space-y-3 max-h-80 overflow-hidden">
        {activity.map((a, i) => {
          const Icon = iconMap[a.type] || Sparkles;
          return (
            <li key={a.id} className="flex items-start gap-3" style={{ animation: i === 0 ? "slideIn 0.4s ease-out" : undefined }}>
              <span className={cls("mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full", toneMap[a.tone])}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm text-stone-800 leading-snug">{a.text}</div>
                <div className="text-[11px] text-stone-400 mt-0.5">{a.time}</div>
              </div>
            </li>
          );
        })}
      </ul>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}

function Marketplace({ inventory, myStock, onRequest, onAddStock, draggedItem, setDraggedItem, dropTarget, setDropTarget, onDrop, activity }) {
  if (inventory.length === 0) {
    return <EmptyState icon={Inbox} title="아직 등록된 재고가 없습니다" body="가장 먼저 등록해보세요." cta={{ label: "재고 등록", onClick: onAddStock }} />;
  }
  const isDragging = draggedItem !== null;

  return (
    <div className="pt-8 sm:pt-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">가용 재고</div>
          <h2 className="mt-2 text-2xl sm:text-3xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>마켓플레이스</h2>
          <p className="mt-2 text-sm text-stone-500">내 재고 카드를 다른 재고 카드 위로 끌어다 놓으면 즉시 교환 요청을 만들 수 있습니다.</p>
        </div>
        <div className="text-sm text-stone-500">{inventory.length}개 등록</div>
      </div>

      <MyStockTray myStock={myStock} onAddStock={onAddStock} draggedItem={draggedItem} setDraggedItem={setDraggedItem} />

      <div className="mt-6 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {inventory.map((item) => (
          <MarketCard
            key={item.id}
            item={item}
            onRequest={onRequest}
            isDragging={isDragging}
            isDropTarget={dropTarget === item.id}
            onDragOver={(e) => { if (!isDragging) return; e.preventDefault(); setDropTarget(item.id); }}
            onDragLeave={() => setDropTarget(null)}
            onDrop={(e) => { e.preventDefault(); onDrop(item); }}
          />
        ))}
      </div>

      <div className="mt-10 hidden lg:block">
        <ActivityFeed activity={activity} />
      </div>
    </div>
  );
}

function MyStockTray({ myStock, onAddStock, draggedItem, setDraggedItem }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-stone-400 bg-white/60 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <GripVertical className="h-4 w-4 text-stone-500" />
          <div className="text-sm font-medium text-stone-900">내 등록 재고</div>
          <span className="text-xs text-stone-500">— 끌어서 교환할 카드 위에 놓으세요</span>
        </div>
        <button onClick={onAddStock} className="text-xs font-medium text-stone-700 hover:text-stone-900">+ 추가</button>
      </div>
      {myStock.length === 0 ? (
        <div className="text-sm text-stone-500 py-3">드래그앤드롭으로 교환하려면 먼저 내 재고를 등록하세요.</div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {myStock.map((m) => (
            <div
              key={m.id}
              draggable
              onDragStart={() => setDraggedItem(m)}
              onDragEnd={() => setDraggedItem(null)}
              className={cls(
                "flex-none w-56 cursor-grab active:cursor-grabbing rounded-xl border bg-white p-3 transition",
                draggedItem?.id === m.id ? "border-stone-900 opacity-50 scale-95" : "border-stone-200 hover:border-stone-900/40"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-[0.2em] uppercase text-stone-400">{m.styleNo}</span>
                <GripVertical className="h-3.5 w-3.5 text-stone-400" />
              </div>
              <div className="mt-1.5 text-sm text-stone-900 truncate" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{m.name}</div>
              <div className="mt-1 text-xs text-stone-500 truncate">{m.size} · {m.quantity}족</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MarketCard({ item, onRequest, isDragging, isDropTarget, onDragOver, onDragLeave, onDrop }) {
  return (
    <article
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cls(
        "group relative flex flex-col rounded-2xl border bg-white p-5 transition",
        isDropTarget ? "border-[#9C4A2A] ring-4 ring-[#9C4A2A]/15 -translate-y-0.5"
        : isDragging ? "border-stone-900/30 border-dashed"
        : "border-stone-900/10 hover:border-stone-900/30 hover:shadow-sm"
      )}
    >
      {isDropTarget && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#9C4A2A] px-3 py-1 text-[11px] font-medium text-white shadow">
          여기에 놓아 교환 요청
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
          <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />{item.retailer}
        </span>
        <span className="text-[11px] tracking-[0.2em] text-stone-400 uppercase">{item.styleNo}</span>
      </div>
      <h3 className="mt-4 text-xl text-stone-900 leading-tight" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{item.name}</h3>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <Field label="사이즈" value={item.size} />
        <Field label="컬러" value={item.colour} />
        <Field label="수량" value={`${item.quantity}족`} />
        <Field label="상태" value={item.condition} />
      </dl>
      {item.preferred && (
        <div className="mt-4 rounded-lg bg-stone-50 p-3 text-xs text-stone-600">
          <span className="text-stone-500">희망 교환: </span><span className="text-stone-800">{item.preferred}</span>
        </div>
      )}
      <button onClick={() => onRequest(item)} className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition">
        교환 요청<ArrowRight className="h-4 w-4" />
      </button>
    </article>
  );
}

function MyRequests({ requests, onBrowse }) {
  if (requests.length === 0) {
    return <EmptyState icon={ListChecks} title="아직 요청이 없습니다" body="마켓플레이스에서 첫 교환을 요청해보세요." cta={{ label: "마켓플레이스 둘러보기", onClick: onBrowse }} />;
  }
  return (
    <div className="pt-8 sm:pt-10">
      <div className="text-[11px] uppercase tracking-[0.3em] text-stone-500">내 활동</div>
      <h2 className="mt-2 text-2xl sm:text-3xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>내 요청</h2>
      <div className="mt-6 overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
        <ul className="divide-y divide-stone-900/10">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-400">
                  <span>{r.id}</span><span>·</span><span>{r.date}</span>
                </div>
                <div className="mt-1 text-lg text-stone-900 truncate" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{r.requestedItem}</div>
                <div className="mt-1 text-sm text-stone-500 truncate">제안: {r.offeredItem}</div>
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
        <ShieldCheck className="h-3.5 w-3.5" />브랜드팀 화면
      </div>
      <h2 className="mt-2 text-2xl sm:text-3xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>승인 대기열</h2>
      <p className="mt-2 max-w-xl text-sm text-stone-600">대기 중인 교환을 검토하고 중개 여부를 결정하세요. 리테일러는 상태 변경만 확인할 수 있으며, 서로의 신원은 노출되지 않습니다.</p>

      <div className="mt-7">
        <div className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">대기 중 · {pending.length}건</div>
        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">처리할 요청이 없습니다.</div>
        ) : (
          <ul className="space-y-3">
            {pending.map((r) => (
              <li key={r.id} className="rounded-2xl border border-stone-900/10 bg-white p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="grid gap-3 sm:grid-cols-3 sm:gap-6 flex-1 min-w-0">
                    <Stat label="요청자" value={r.requester} />
                    <Stat label="요청 품목" value={r.requestedItem} />
                    <Stat label="제안 품목" value={r.offeredItem} />
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => onReject(r.id)} className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:border-rose-400 hover:text-rose-700 transition"><X className="h-4 w-4" />거절</button>
                    <button onClick={() => onApprove(r.id)} className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition"><Check className="h-4 w-4" />승인</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {decided.length > 0 && (
        <div className="mt-10">
          <div className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-3">최근 처리 내역</div>
          <div className="overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
            <ul className="divide-y divide-stone-900/10">
              {decided.map((r) => (
                <li key={r.id} className="flex items-center justify-between p-4 text-sm">
                  <div className="min-w-0">
                    <div className="text-stone-900 truncate">{r.requestedItem}</div>
                    <div className="text-xs text-stone-500 truncate">{r.requester} · 제안 {r.offeredItem}</div>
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
  const [form, setForm] = useState({ styleNo: "", name: "", size: "", colour: "", quantity: "", condition: "신품, 박스 포함", preferred: "", notes: "" });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const valid = form.styleNo && form.name && form.size && form.quantity;

  return (
    <ModalShell title="재고 등록" subtitle="처리하고 싶은 재고를 등록하세요. * 표시는 필수 항목입니다." onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="스타일 번호 *" value={form.styleNo} onChange={(v) => set("styleNo", v)} placeholder="예: FW-2419" />
        <Input label="제품명 *" value={form.name} onChange={(v) => set("name", v)} placeholder="예: Aspen Trail Runner" />
        <Input label="사이즈 *" value={form.size} onChange={(v) => set("size", v)} placeholder="예: EU 41–45" />
        <Input label="컬러" value={form.colour} onChange={(v) => set("colour", v)} placeholder="예: Sand / Bone" />
        <Input label="수량 *" type="number" value={form.quantity} onChange={(v) => set("quantity", v)} placeholder="예: 24" />
        <Select label="상태" value={form.condition} onChange={(v) => set("condition", v)} options={["신품, 박스 포함", "신품, 박스 없음", "고객 반품, 미착용", "B-급"]} />
        <div className="sm:col-span-2"><Input label="희망 교환 품목" value={form.preferred} onChange={(v) => set("preferred", v)} placeholder="예: 로퍼 또는 첼시 부츠" /></div>
        <div className="sm:col-span-2"><Textarea label="메모" value={form.notes} onChange={(v) => set("notes", v)} placeholder="브랜드팀이 알아두면 좋을 사항" /></div>
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button onClick={onClose} className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900">취소</button>
        <button disabled={!valid} onClick={() => onSubmit(form)} className={cls("inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition", valid ? "bg-stone-900 text-[#F6F2EA] hover:bg-stone-800" : "bg-stone-200 text-stone-400 cursor-not-allowed")}>
          등록하기<ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function RequestModal({ item, myStock, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(myStock[0] || null);
  return (
    <ModalShell title="교환 요청" subtitle="브랜드팀이 검토 후 중개합니다. 양측의 신원은 비공개로 유지됩니다." onClose={onClose}>
      <div className="rounded-xl border border-stone-900/10 bg-stone-50 p-4">
        <div className="text-[11px] uppercase tracking-[0.2em] text-stone-500">요청 품목</div>
        <div className="mt-1 text-lg text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{item.name}</div>
        <div className="mt-1 text-sm text-stone-600">{item.styleNo} · {item.size} · {item.colour} · {item.quantity}족</div>
      </div>
      {myStock.length > 0 && (
        <div className="mt-4">
          <div className="text-xs font-medium text-stone-600 mb-2">제안할 내 재고</div>
          <div className="space-y-2">
            {myStock.map((m) => (
              <button key={m.id} onClick={() => setSelectedOffer(m)} className={cls("w-full text-left rounded-lg border p-3 transition", selectedOffer?.id === m.id ? "border-stone-900 bg-stone-900/5" : "border-stone-200 hover:border-stone-400")}>
                <div className="text-sm font-medium text-stone-900">{m.name} <span className="text-stone-400">·</span> {m.styleNo}</div>
                <div className="text-xs text-stone-500 mt-0.5">{m.size} · {m.quantity}족</div>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4 flex items-center gap-3 text-sm text-stone-600">
        <Clock className="h-4 w-4 flex-none" />제출 즉시 <span className="font-medium text-stone-900">승인 대기</span> 상태로 전환됩니다.
      </div>
      <div className="mt-5">
        <Textarea label="브랜드팀에 보낼 메시지 (선택)" value={note} onChange={setNote} placeholder="예: Marlowe Loafer 잉여분과 교환 가능합니다." />
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button onClick={onClose} className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900">취소</button>
        <button onClick={() => onSubmit(note, selectedOffer)} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition">
          요청 제출<ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function SwapConfirmModal({ mine, theirs, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  return (
    <ModalShell title="교환 매칭 확인" subtitle="끌어다 놓은 두 품목의 교환을 요청합니다. 브랜드팀이 검토합니다." onClose={onClose}>
      <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
        <SwapCard label="내가 제안" item={mine} tone="stone" />
        <div className="flex justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#9C4A2A] text-white"><Repeat className="h-4 w-4" /></div>
        </div>
        <SwapCard label="요청 품목" item={theirs} tone="amber" />
      </div>
      <div className="mt-5">
        <Textarea label="메시지 (선택)" value={note} onChange={setNote} placeholder="예: 즉시 발송 가능합니다." />
      </div>
      <div className="mt-7 flex items-center justify-end gap-2">
        <button onClick={onClose} className="rounded-full px-4 py-2 text-sm text-stone-600 hover:text-stone-900">취소</button>
        <button onClick={() => onSubmit(note)} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition">
          교환 요청 제출<ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </ModalShell>
  );
}

function SwapCard({ label, item, tone }) {
  const ring = tone === "amber" ? "ring-[#9C4A2A]/30 bg-[#9C4A2A]/5" : "ring-stone-200 bg-stone-50";
  return (
    <div className={cls("rounded-xl ring-1 p-4", ring)}>
      <div className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{label}</div>
      <div className="mt-1 text-base text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{item.name}</div>
      <div className="text-xs text-stone-600 mt-0.5">{item.styleNo} · {item.size}</div>
      <div className="text-xs text-stone-500 mt-1">{item.quantity}족</div>
    </div>
  );
}

function ModalShell({ title, subtitle, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full sm:max-w-2xl sm:mx-4 max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#F6F2EA] shadow-2xl ring-1 ring-stone-900/10">
        <div className="flex items-start justify-between gap-4 border-b border-stone-900/10 px-6 py-5">
          <div>
            <h3 className="text-xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>{title}</h3>
            {subtitle && <p className="mt-1 text-sm text-stone-600">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-stone-500 hover:bg-stone-200 hover:text-stone-900 transition" aria-label="닫기"><X className="h-4 w-4" /></button>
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
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10" />
    </label>
  );
}
function Textarea({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-600">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10 resize-none" />
    </label>
  );
}
function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-stone-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
function Field({ label, value }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.15em] text-stone-400">{label}</dt>
      <dd className="mt-0.5 text-stone-900">{value}</dd>
    </div>
  );
}
function Stat({ label, value }) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] uppercase tracking-[0.2em] text-stone-400">{label}</div>
      <div className="mt-0.5 text-sm text-stone-900 truncate">{value}</div>
    </div>
  );
}
function EmptyState({ icon: Icon, title, body, cta }) {
  return (
    <div className="pt-16 sm:pt-24">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white border border-stone-900/10"><Icon className="h-5 w-5 text-stone-600" /></div>
        <h3 className="mt-5 text-2xl text-stone-900" style={{ fontFamily: "'Fraunces', serif", fontWeight: 400 }}>{title}</h3>
        <p className="mt-2 text-sm text-stone-600">{body}</p>
        {cta && <button onClick={cta.onClick} className="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-[#F6F2EA] hover:bg-stone-800 transition">{cta.label}<ArrowRight className="h-4 w-4" /></button>}
      </div>
    </div>
  );
}
