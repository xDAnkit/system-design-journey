import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  User,
  ShoppingBag,
  CreditCard,
  Landmark,
  Server,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Check,
  ShieldCheck,
  Clock,
  RefreshCw,
  ArrowRight,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import "./index.css";

/* ---------------- nodes ---------------- */
type NodeId = "user" | "app" | "gateway" | "bank" | "backend" | "attacker";
type CardSide = "right" | "left" | "top" | "bottom";
type CardAlign = "center" | "start" | "end";
type CardPlace = { side: CardSide; align: CardAlign };
const SIDE_CLS: Record<CardSide, Record<CardAlign, string>> = {
  right: {
    center: "left-full top-1/2 -translate-y-1/2 ml-2.5",
    start: "left-full top-0 ml-2.5",
    end: "left-full bottom-0 ml-2.5",
  },
  left: {
    center: "right-full top-1/2 -translate-y-1/2 mr-2.5",
    start: "right-full top-0 mr-2.5",
    end: "right-full bottom-0 mr-2.5",
  },
  top: {
    center: "bottom-full left-1/2 -translate-x-1/2 mb-2.5",
    start: "bottom-full left-0 mb-2.5",
    end: "bottom-full right-0 mb-2.5",
  },
  bottom: {
    center: "top-full left-1/2 -translate-x-1/2 mt-2.5",
    start: "top-full left-0 mt-2.5",
    end: "top-full right-0 mt-2.5",
  },
};
const NODES: Record<
  NodeId,
  {
    n: number;
    name: string;
    sub: string;
    x: number;
    y: number;
    info: string;
    Icon: any;
  }
> = {
  user: {
    n: 1,
    name: "User",
    sub: "Customer",
    x: 100,
    y: 235,
    info: "User — Jaldi app pe order karta hai aur Pay dabata hai.",
    Icon: User,
  },
  app: {
    n: 2,
    name: "Jaldi (The Late)",
    sub: "e-commerce app",
    x: 305,
    y: 90,
    info: "Jaldi (The Late) e-commerce app — yahi order dikhata hai, payment start karta hai, aur payment ke baad user yahin wapas aata hai.",
    Icon: ShoppingBag,
  },
  gateway: {
    n: 3,
    name: "Payment Gateway",
    sub: "Razorpay / Stripe / PhonePe",
    x: 480,
    y: 235,
    info: "Payment Gateway — app aur bank ke beech ka pul. User ka payment leta hai, bank se baat karta hai, aur result app backend ko bhejta hai.",
    Icon: CreditCard,
  },
  bank: {
    n: 4,
    name: "Bank System",
    sub: "User's Bank",
    x: 655,
    y: 90,
    info: "Bank System — user ka paisa yahan se kata jaata hai. Bank sirf payment gateway se baat karta hai.",
    Icon: Landmark,
  },
  backend: {
    n: 5,
    name: "Jaldi Backend",
    sub: "Server",
    x: 305,
    y: 360,
    info: "Jaldi Backend — gateway ka webhook yahi receive karta hai, verify karke payment status save karta hai.",
    Icon: Server,
  },
  attacker: {
    n: 6,
    name: "Attacker",
    sub: "Fake webhook",
    x: 655,
    y: 360,
    info: "Attacker — nakli webhook bhej ke bina pay kiye order PAID karwana chahta hai.",
    Icon: ShieldAlert,
  },
};

/* ---------------- cases ---------------- */
type Tone = "normal" | "success" | "fail" | "warn";
type Step = {
  from: NodeId;
  to: NodeId;
  label: string;
  note: string;
  payload?: string;
  tone?: Tone;
};
type Case = { title: string; tag: string; steps: Step[] };

const CASES: Case[] = [
  {
    title: "Happy Path — Sab sahi",
    tag: "SUCCESS",
    steps: [
      {
        from: "user",
        to: "app",
        label: "Order aur Pay",
        note: "User Jaldi (The Late) e-commerce app pe order karta hai aur Pay dabata hai. App backend pe payment order ban jaata hai.",
        payload: "orderId: JLD…4815",
      },
      {
        from: "app",
        to: "gateway",
        label: "App → Gateway page",
        note: "App user ko payment gateway ke checkout page pe bhejta hai — orderId, amount aur callback URL ke saath. Gateway jaise Razorpay, Stripe, PhonePe.",
        payload: "orderId · ₹10,000 · callback URL",
      },
      {
        from: "gateway",
        to: "bank",
        label: "Gateway → Bank",
        note: "User gateway page pe UPI / card / netbanking se pay karta hai. Gateway bank se baat karke paisa collect karwata hai.",
        payload: "Debit: ₹10,000",
      },
      {
        from: "bank",
        to: "gateway",
        label: "Bank: SUCCESS",
        note: "Bank paisa debit karke gateway ko confirm karta hai — payment ho gaya.",
        payload: "txnId: PAY…99",
        tone: "success",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook → Jaldi Backend",
        note: "Gateway server-to-server webhook bhejta hai: payment SUCCESS. Ye user ke browser se nahi jaata.",
        payload: "paymentId · status: SUCCESS",
        tone: "success",
      },
      {
        from: "gateway",
        to: "app",
        label: "User → Jaldi App wapas",
        note: "Saath-saath gateway user ko wapas Jaldi app pe redirect karta hai. Webhook aur redirect parallel chalte hain.",
        tone: "success",
      },
      {
        from: "app",
        to: "backend",
        label: "Status check",
        note: "App backend se poochta hai — webhook aa gaya? Haan. User ko Order Confirmed dikh gaya.",
        payload: "SUCCESS ✓",
        tone: "success",
      },
    ],
  },
  {
    title: "Failed / Cancelled",
    tag: "FAILED",
    steps: [
      {
        from: "user",
        to: "app",
        label: "Order aur Pay",
        note: "User Jaldi app pe order bana ke payment start karta hai.",
        payload: "orderId: JLD…4815",
      },
      {
        from: "app",
        to: "gateway",
        label: "App → Gateway page",
        note: "User gateway ke checkout page pe pahuncha.",
        payload: "₹10,000",
      },
      {
        from: "gateway",
        to: "gateway",
        label: "Cancel / Fail",
        note: "User ne gateway page pe cancel kar diya, ya UPI / card fail ho gaya. Paisa nahi kata.",
        tone: "fail",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook: FAILED",
        note: "Gateway webhook me FAILED bhejta hai, taaki app side pe bhi status clear rahe.",
        payload: "status: FAILED",
        tone: "fail",
      },
      {
        from: "gateway",
        to: "app",
        label: "User wapas App pe",
        note: "User Jaldi app pe wapas aata hai — “Payment failed, dobara try karo.” Order abhi bhi unpaid hai.",
        tone: "fail",
      },
    ],
  },
  {
    title: "Paisa kata, bank bola FAILED",
    tag: "MISMATCH",
    steps: [
      {
        from: "app",
        to: "gateway",
        label: "App → Gateway page",
        note: "User gateway page pe payment karta hai.",
        payload: "₹10,000",
      },
      {
        from: "gateway",
        to: "bank",
        label: "Gateway → Bank",
        note: "Gateway bank se paisa collect karwata hai.",
        payload: "Debit request: ₹10,000",
      },
      {
        from: "bank",
        to: "bank",
        label: "Paisa kat gaya",
        note: "Account se paisa debit ho gaya… lekin bank ke andar kuch gadbad ho gayi.",
        payload: "Debit: ₹10,000",
        tone: "warn",
      },
      {
        from: "bank",
        to: "gateway",
        label: "Bank: FAILED",
        note: "Bank gateway ko FAILED bhej deta hai — jabki paisa kat chuka hai. Yahi sabse dangerous case hai.",
        payload: "status: FAILED",
        tone: "fail",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook: FAILED",
        note: "Gateway wahi FAILED webhook Jaldi Backend ko bhej deta hai.",
        payload: "status: FAILED",
        tone: "fail",
      },
      {
        from: "backend",
        to: "backend",
        label: "PENDING rakha",
        note: "Jaldi Backend turant final FAILED nahi maanta. Status PENDING / under-verification rakhta hai.",
        tone: "warn",
      },
      {
        from: "backend",
        to: "gateway",
        label: "Status inquiry",
        note: "Backend gateway se dobara poochta hai — asal me hua kya tha?",
        payload: "paymentId se inquiry",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Asli jawab: SUCCESS",
        note: "Gateway bank se confirm karke batata hai paisa mil gaya tha. Status SUCCESS ho gaya. User ko dobara pay nahi karna pada.",
        payload: "status: SUCCESS",
        tone: "success",
      },
    ],
  },
  {
    title: "Session timeout, payment ho gaya",
    tag: "TIMEOUT",
    steps: [
      {
        from: "app",
        to: "gateway",
        label: "App → Gateway page",
        note: "User gateway page pe gaya aur payment kar diya.",
        payload: "₹10,000",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook: SUCCESS",
        note: "Gateway ka webhook Jaldi Backend ko mil gaya. Payment record SUCCESS save ho gaya.",
        payload: "status: SUCCESS",
        tone: "success",
      },
      {
        from: "gateway",
        to: "app",
        label: "User wapas aaya…",
        note: "Lekin itni der me Jaldi app ka session timeout ho gaya. User ko login page dikha.",
        tone: "warn",
      },
      {
        from: "user",
        to: "app",
        label: "Dobara login",
        note: "User ghabra ke dobara login karta hai — “paisa gaya, order confirm hua ya nahi?”",
        tone: "warn",
      },
      {
        from: "app",
        to: "backend",
        label: "History me SUCCESS",
        note: "Order history me PAID dikh gaya, kyunki webhook pehle hi aa chuka tha. Session gaya, payment nahi.",
        payload: "SUCCESS ✓",
        tone: "success",
      },
    ],
  },
  {
    title: "Webhook vs Redirect — Race",
    tag: "RACE",
    steps: [
      {
        from: "gateway",
        to: "gateway",
        label: "Payment SUCCESS",
        note: "Gateway pe payment complete. Ab gateway ko do kaam ek saath karne hain: webhook bhejna aur user ko redirect karna.",
        tone: "success",
      },
      {
        from: "gateway",
        to: "app",
        label: "Redirect pehle pahunch gaya",
        note: "User browser se turant Jaldi app pe aa gaya — lekin webhook abhi raste me hai!",
        tone: "warn",
      },
      {
        from: "app",
        to: "backend",
        label: "Status check: kuch nahi",
        note: "App backend se poochta hai — abhi tak koi webhook nahi aaya. User ko “Processing…” dikhta hai, FAILED nahi.",
        payload: "status: PROCESSING",
        tone: "warn",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook aa gaya",
        note: "Thodi der me webhook pahunch gaya. Backend ne SUCCESS save kar liya.",
        payload: "status: SUCCESS",
        tone: "success",
      },
      {
        from: "app",
        to: "user",
        label: "SUCCESS dikha",
        note: "Page refresh / auto-check pe user ko Order Confirmed dikh gaya. Race handle ho gayi — bas thoda wait karwana pada.",
        tone: "success",
      },
    ],
  },
  {
    title: "Status Inquiry — Polling",
    tag: "POLLING",
    steps: [
      {
        from: "gateway",
        to: "app",
        label: "User wapas, webhook gayab",
        note: "User wapas aa gaya lekin webhook kabhi aaya hi nahi. Status unknown hai.",
        tone: "warn",
      },
      {
        from: "backend",
        to: "gateway",
        label: "Inquiry #1",
        note: "Backend khud gateway se poochta hai: is payment ka status kya hai?",
        payload: "try 1 · turant",
      },
      {
        from: "backend",
        to: "gateway",
        label: "Inquiry #2",
        note: "Jawab nahi / pending. Thoda ruk ke dobara — exponential backoff (har try ka gap double).",
        payload: "try 2 · 30s baad",
      },
      {
        from: "backend",
        to: "gateway",
        label: "Inquiry #3",
        note: "Har baar gap badhta hai, saath me chhota random jitter — taaki saare server ek saath gateway pe na toot padein.",
        payload: "try 3 · 2m + jitter",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Jawab: SUCCESS",
        note: "Gateway ne bank se confirm karke status de diya. Backend status update kar deta hai, polling band.",
        payload: "status: SUCCESS",
        tone: "success",
      },
    ],
  },
  {
    title: "Duplicate Webhook — Idempotency",
    tag: "DUPLICATE",
    steps: [
      {
        from: "gateway",
        to: "backend",
        label: "Webhook #1",
        note: "Gateway ne SUCCESS webhook bheja. Backend ne process kar liya.",
        payload: "paymentId: PAY…99",
        tone: "success",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook #2 (dobara)",
        note: "Network doubt me gateway wahi webhook dobara bhej deta hai. Ye hota rehta hai.",
        payload: "paymentId: PAY…99",
        tone: "warn",
      },
      {
        from: "backend",
        to: "backend",
        label: "Pehchan liya",
        note: "Backend paymentId + txnId dekh ke samajh gaya — ye pehle process ho chuka hai. Dobara entry nahi banegi.",
        payload: "already processed",
        tone: "success",
      },
      {
        from: "backend",
        to: "gateway",
        label: "OK jawab",
        note: "Gateway ko phir bhi OK bol diya, taaki wo retry band kar de. Ek payment = ek hi record.",
        payload: "200 OK",
        tone: "success",
      },
    ],
  },
  {
    title: "Nakli Webhook — Attacker",
    tag: "SECURITY",
    steps: [
      {
        from: "attacker",
        to: "backend",
        label: "Nakli SUCCESS webhook",
        note: "Attacker bina pay kiye seedha Jaldi Backend ko “SUCCESS” webhook bhejta hai.",
        payload: "status: SUCCESS (fake)",
        tone: "fail",
      },
      {
        from: "backend",
        to: "backend",
        label: "Signature check",
        note: "Har asli webhook pe gateway ki secret key se signature hota hai. Backend pehle wahi verify karta hai.",
        payload: "HMAC-SHA256",
      },
      {
        from: "backend",
        to: "backend",
        label: "Signature match nahi",
        note: "Attacker ke paas secret key nahi hai — signature galat nikla. Webhook wahi reject.",
        payload: "invalid signature",
        tone: "fail",
      },
      {
        from: "backend",
        to: "attacker",
        label: "Rejected",
        note: "Status change nahi hua. Order unpaid hi raha. Nakli webhook ka koi fayda nahi.",
        payload: "401 rejected",
        tone: "success",
      },
    ],
  },
  {
    title: "Return Verification",
    tag: "VERIFY",
    steps: [
      {
        from: "gateway",
        to: "app",
        label: "User return aaya",
        note: "Gateway user ko Jaldi app pe wapas bhejta hai, return data ke saath.",
        payload: "paymentId + status + checksum",
      },
      {
        from: "app",
        to: "backend",
        label: "Data backend ko",
        note: "App return data ko aankh band karke nahi maanta — backend ko verification ke liye deta hai.",
      },
      {
        from: "backend",
        to: "backend",
        label: "Checksum + amount match",
        note: "Backend checksum verify karta hai aur amount order se match karta hai. Browser se aaya data badla to nahi gaya?",
        payload: "amount ₹10,000 ✓",
      },
      {
        from: "app",
        to: "user",
        label: "Order Confirmed dikha",
        note: "Sab match hua tabhi user ko Order Confirmed dikha. Asli bharosa webhook pe hai, return data sirf display ke liye.",
        tone: "success",
      },
    ],
  },
  {
    title: "Re-login aur History",
    tag: "HISTORY",
    steps: [
      {
        from: "user",
        to: "app",
        label: "Browser band ho gaya",
        note: "Payment ke beech me browser band / net gaya. User ko kuch pata nahi chala.",
        tone: "warn",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook phir bhi aaya",
        note: "Webhook server-to-server hai — user ke browser se uska koi lena-dena nahi. Wo pahunch gaya.",
        payload: "status: SUCCESS",
        tone: "success",
      },
      {
        from: "user",
        to: "app",
        label: "Baad me login",
        note: "User kuch ghante baad dobara login karta hai.",
        payload: "login",
      },
      {
        from: "app",
        to: "backend",
        label: "History check",
        note: "App backend se order history laata hai.",
        payload: "order history",
      },
      {
        from: "app",
        to: "user",
        label: "Paid dikh gaya",
        note: "Order PAID dikh raha hai, receipt bhi download ho gayi. Dobara payment ki zaroorat nahi.",
        tone: "success",
      },
    ],
  },
  {
    title: "SMS Notification",
    tag: "SMS",
    steps: [
      {
        from: "gateway",
        to: "gateway",
        label: "Payment SUCCESS",
        note: "Gateway pe payment complete ho gaya.",
        tone: "success",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Webhook: SUCCESS",
        note: "Gateway Jaldi Backend ko webhook bhejta hai.",
        payload: "status: SUCCESS",
        tone: "success",
      },
      {
        from: "gateway",
        to: "user",
        label: "SMS gaya",
        note: "Gateway user ke mobile pe SMS bhejta hai — payment successful, paymentId ke saath. User app pe ho ya na ho, khabar mil gayi.",
        payload: "SMS: Paid ₹10,000 · PAY…99",
        tone: "success",
      },
    ],
  },
  {
    title: "Onboarding + Redirect Payload",
    tag: "PAYLOAD",
    steps: [
      {
        from: "gateway",
        to: "backend",
        label: "Gateway onboarding",
        note: "Pehle gateway Jaldi ke saath onboard hota hai — merchant ID, webhook URL aur secret key exchange hoti hai.",
        payload: "merchantId · webhookUrl · key",
      },
      {
        from: "user",
        to: "app",
        label: "Order banaya",
        note: "User order banata hai, amount breakup ke saath.",
        payload: "Items ₹8,500 · Delivery ₹500 · Tax ₹1,000",
      },
      {
        from: "app",
        to: "gateway",
        label: "Payload ke saath redirect",
        note: "App user ko gateway pe bhejta hai — payload me orderId, merchantId, amount aur callback URL jaata hai.",
        payload: "orderId · merchantId · ₹10,000",
      },
      {
        from: "gateway",
        to: "gateway",
        label: "Breakup validate",
        note: "Gateway check karta hai: items + delivery + tax = total amount? Match hua tabhi payment page khulta hai.",
        payload: "total ₹10,000 ✓",
        tone: "success",
      },
    ],
  },
  {
    title: "IP Allowlist, Rate Limit, Audit",
    tag: "SECURITY",
    steps: [
      {
        from: "gateway",
        to: "backend",
        label: "Webhook aaya",
        note: "Webhook Jaldi Backend pe aaya. Pehla check: ye gateway ke allowed IP se aaya hai?",
        payload: "source IP check",
      },
      {
        from: "backend",
        to: "backend",
        label: "IP allowlist ✓",
        note: "IP allowlist me hai. Agar bahar ka IP hota, yahi reject ho jaata.",
        payload: "allowlisted",
        tone: "success",
      },
      {
        from: "backend",
        to: "backend",
        label: "Rate limit check",
        note: "Ek minute me hadd se zyada webhook? Rate limit cross to thoda slow / block — system safe rahe.",
        payload: "within limit",
        tone: "success",
      },
      {
        from: "backend",
        to: "backend",
        label: "Audit log likha",
        note: "Har webhook ka audit log: kab aaya, kahan se, kya status, kya result. Baad me dispute ho to yahi saboot hai.",
        payload: "audit: time · IP · paymentId · result",
      },
    ],
  },
  {
    title: "Webhook Domain Migration",
    tag: "MIGRATION",
    steps: [
      {
        from: "gateway",
        to: "backend",
        label: "Purana domain webhook",
        note: "Gateway ke purane domain (legacy config) se webhook aa raha hai. Ek din me sab switch nahi hota.",
        payload: "old-domain webhook",
        tone: "warn",
      },
      {
        from: "backend",
        to: "backend",
        label: "Dono config active",
        note: "Migration ke time Jaldi Backend purana aur naya — dono config accept karta hai. Koi payment atke nahi.",
        payload: "legacy + new",
      },
      {
        from: "gateway",
        to: "backend",
        label: "Naya domain webhook",
        note: "Gateway dheere-dheere naye domain se webhook bhejna shuru karta hai.",
        payload: "new webhook",
        tone: "success",
      },
      {
        from: "backend",
        to: "backend",
        label: "Legacy band",
        note: "Sab traffic naye pe aa gaya, tab purani config band. Bina downtime ke migration complete.",
        payload: "legacy off ✓",
        tone: "success",
      },
    ],
  },
];

/* ---------------- geometry ---------------- */
const BEND: Record<string, number> = {
  "user>app": -34,
  "app>user": -34,
  "app>gateway": -48,
  "gateway>app": -48,
  "gateway>bank": 48,
  "bank>gateway": 48,
  "gateway>backend": 48,
  "backend>gateway": 48,
  "gateway>user": 24,
  "app>backend": -48,
  "backend>app": -48,
  "attacker>backend": 46,
  "backend>attacker": 46,
};
function geom(from: NodeId, to: NodeId) {
  const a = NODES[from],
    b = NODES[to];
  if (from === to)
    return {
      self: true,
      a,
      b,
      cx: a.x,
      cy: a.y - 78,
      sx: a.x - 46,
      sy: a.y - 30,
      ex: a.x + 46,
      ey: a.y - 30,
    };
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  const ux = dx / len,
    uy = dy / len;
  const bend = BEND[`${from}>${to}`] ?? 0;
  return {
    self: false,
    a,
    b,
    sx: a.x + ux * 66,
    sy: a.y + uy * 46,
    ex: b.x - ux * 70,
    ey: b.y - uy * 48,
    cx: (a.x + b.x) / 2 + -uy * bend,
    cy: (a.y + b.y) / 2 + ux * bend,
  };
}
function pointAt(g: ReturnType<typeof geom>, t: number) {
  if (g.self) {
    const ang = Math.PI * 0.85 - t * Math.PI * 1.7;
    return { x: g.a.x + Math.cos(ang) * 72, y: g.a.y + Math.sin(ang) * -62 };
  }
  const u = 1 - t;
  return {
    x: u * u * g.sx + 2 * u * t * g.cx + t * t * g.ex,
    y: u * u * g.sy + 2 * u * t * g.cy + t * t * g.ey,
  };
}
function pathD(g: ReturnType<typeof geom>) {
  if (g.self) {
    const pts = Array.from({ length: 33 }, (_, i) => pointAt(g, i / 32));
    return (
      "M " + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")
    );
  }
  return `M ${g.sx} ${g.sy} Q ${g.cx} ${g.cy} ${g.ex} ${g.ey}`;
}
function pathLen(g: ReturnType<typeof geom>) {
  let L = 0,
    prev = pointAt(g, 0);
  for (let i = 1; i <= 40; i++) {
    const p = pointAt(g, i / 40);
    L += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return L;
}
const TONE: Record<Tone, string> = {
  normal: "#1d4ed8",
  success: "#15803d",
  fail: "#dc2626",
  warn: "#d97706",
};
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---------------- app ---------------- */
export default function App() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [completed, setCompleted] = useState(0); // steps done
  const [animStep, setAnimStep] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hoverNode, setHoverNode] = useState<NodeId>("user");
  const [maxDone, setMaxDone] = useState(0);
  const [cardSide, setCardSide] = useState<Partial<Record<NodeId, CardPlace>>>(
    {},
  );
  /* stage ka scale — bade screen pe line moti na ho jaye, isliye stroke isi se tune hota hai */
  const [stageScale, setStageScale] = useState(1);
  const stageRef = useRef<HTMLElement | null>(null);
  const nodeRefs = useRef<Partial<Record<NodeId, HTMLDivElement | null>>>({});
  const cardRefs = useRef<Partial<Record<NodeId, HTMLDivElement | null>>>({});
  const cardSideRef = useRef<Partial<Record<NodeId, CardPlace>>>({}); // checks jama hote rahenge, peeche jaane pe bhi nahi hatenge

  const raf = useRef(0);
  const progRef = useRef(0);
  const chainRef = useRef(false);
  const timer = useRef<any>(null);

  const cs = CASES[caseIdx];
  const total = cs.steps.length;
  const finished = completed >= total && animStep === null;
  const currentStep =
    animStep !== null
      ? cs.steps[animStep]
      : completed > 0
        ? cs.steps[completed - 1]
        : null;
  const activeNodes: NodeId[] = currentStep
    ? [currentStep.from, currentStep.to]
    : ["user"];

  const stopAnim = () => {
    cancelAnimationFrame(raf.current);
    clearTimeout(timer.current);
  };

  const runStep = (i: number, chain: boolean) => {
    chainRef.current = chain;
    setAnimStep(i);
    setPlaying(chain);
    const dur = 1250;
    const start = performance.now() - progRef.current * dur;
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / dur);
      progRef.current = raw;
      setProgress(ease(raw));
      if (raw < 1) {
        raf.current = requestAnimationFrame(tick);
        return;
      }
      progRef.current = 0;
      setProgress(0);
      setAnimStep(null);
      setCompleted(i + 1);
      setMaxDone((m) => Math.max(m, i + 1));
      if (chainRef.current && i + 1 < total) {
        timer.current = setTimeout(() => runStep(i + 1, true), 650);
      } else setPlaying(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const play = () => {
    if (animStep !== null) {
      // resume paused
      runStep(animStep, true);
      return;
    }
    if (finished) {
      setCompleted(0);
      setMaxDone(0);
      progRef.current = 0;
      timer.current = setTimeout(() => runStep(0, true), 60);
      return;
    }
    progRef.current = 0;
    runStep(completed, true);
  };
  const pause = () => {
    stopAnim();
    chainRef.current = false;
    setPlaying(false);
  };
  const next = () => {
    if (animStep !== null) {
      runStep(animStep, false);
      return;
    }
    if (completed < total) {
      progRef.current = 0;
      runStep(completed, false);
    }
  };
  const back = () => {
    stopAnim();
    chainRef.current = false;
    setPlaying(false);
    progRef.current = 0;
    setProgress(0);
    setAnimStep(null);
    setCompleted((c) =>
      Math.max(
        0,
        (animStep !== null ? animStep : c) - (animStep !== null ? 0 : 1),
      ),
    );
  };
  const reset = () => {
    stopAnim();
    chainRef.current = false;
    setPlaying(false);
    progRef.current = 0;
    setProgress(0);
    setAnimStep(null);
    setCompleted(0);
    setMaxDone(0);
  };
  const pickCase = (i: number) => {
    stopAnim();
    chainRef.current = false;
    setPlaying(false);
    progRef.current = 0;
    setProgress(0);
    setAnimStep(null);
    setCompleted(0);
    setMaxDone(0);
    setCaseIdx(i);
    setHoverNode("user");
  };
  const jumpStep = (i: number) => {
    stopAnim();
    progRef.current = 0;
    setProgress(0);
    setCompleted(i);
    timer.current = setTimeout(() => runStep(i, false), 40);
  };

  useEffect(() => () => stopAnim(), []);

  const showAttacker = cs.steps.some(
    (s) => s.from === "attacker" || s.to === "attacker",
  );

  /* path geometry sirf case badalne pe dobara banti hai — har frame pe nahi,
     isliye play ke dauraan arrow animation smooth rehti hai */
  const paths = useMemo(
    () =>
      cs.steps.map((s) => {
        const g = geom(s.from, s.to);
        return { d: pathD(g), len: pathLen(g) };
      }),
    [cs],
  );

  /* check-card placement — canvas measure karke har node ke liye free side choose karo:
     card canvas ke andar rahe, kisi node ya doosre card se takraye nahi */
  useLayoutEffect(() => {
    const compute = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const W = stage.offsetWidth,
        H = stage.offsetHeight;
      if (!W || !H) return;
      const scale = W / 800;
      setStageScale((p) => (Math.abs(p - scale) > 0.01 ? scale : p));
      type R = { x: number; y: number; w: number; h: number };
      type Cand = { side: CardSide; align: CardAlign; r: R };
      const GAP = 10,
        M = 6;
      const overlap = (a: R, b: R) =>
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y;
      const area = (a: R, b: R) =>
        Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
        Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const inflate = (r: R, p: number): R => ({
        x: r.x - p,
        y: r.y - p,
        w: r.w + p * 2,
        h: r.h + p * 2,
      });
      const inBounds = (r: R) =>
        r.x >= M && r.y >= M && r.x + r.w <= W - M && r.y + r.h <= H - M;

      const nodeRects: ({ id: NodeId } & R)[] = [];
      (Object.keys(NODES) as NodeId[]).forEach((id) => {
        if (id === "attacker" && !showAttacker) return;
        const el = nodeRefs.current[id];
        if (el)
          nodeRects.push({
            id,
            x: el.offsetLeft - el.offsetWidth / 2,
            y: el.offsetTop - el.offsetHeight / 2,
            w: el.offsetWidth,
            h: el.offsetHeight,
          });
      });

      const items: { id: NodeId; cands: Cand[]; fitCount: number }[] = [];
      (Object.keys(NODES) as NodeId[]).forEach((id) => {
        const cardEl = cardRefs.current[id];
        const node = nodeRects.find((n) => n.id === id);
        if (!cardEl || !node) return;
        const cw = cardEl.offsetWidth,
          ch = cardEl.offsetHeight;
        if (!cw || !ch) return;
        const cx = node.x + node.w / 2,
          cy = node.y + node.h / 2;
        const vXs: { align: CardAlign; x: number }[] = [
          { align: "center", x: cx - cw / 2 },
          { align: "start", x: node.x },
          { align: "end", x: node.x + node.w - cw },
        ];
        const vYs: { align: CardAlign; y: number }[] = [
          { align: "center", y: cy - ch / 2 },
          { align: "start", y: node.y },
          { align: "end", y: node.y + node.h - ch },
        ];
        const cands: Cand[] = [
          ...vYs.map((v) => ({
            side: "right" as CardSide,
            align: v.align,
            r: { x: node.x + node.w + GAP, y: v.y, w: cw, h: ch },
          })),
          ...vYs.map((v) => ({
            side: "left" as CardSide,
            align: v.align,
            r: { x: node.x - GAP - cw, y: v.y, w: cw, h: ch },
          })),
          ...vXs.map((v) => ({
            side: "top" as CardSide,
            align: v.align,
            r: { x: v.x, y: node.y - GAP - ch, w: cw, h: ch },
          })),
          ...vXs.map((v) => ({
            side: "bottom" as CardSide,
            align: v.align,
            r: { x: v.x, y: node.y + node.h + GAP, w: cw, h: ch },
          })),
        ];
        const rx = cx / W,
          ry = cy / H;
        const prefs: CardSide[] =
          rx < 0.38
            ? ["right", "bottom", "top", "left"]
            : rx > 0.62
              ? ["left", "bottom", "top", "right"]
              : ry < 0.5
                ? ["bottom", "right", "left", "top"]
                : ["top", "right", "left", "bottom"];
        cands.sort((a, b) => prefs.indexOf(a.side) - prefs.indexOf(b.side));
        const fitCount = cands.filter(
          (c) =>
            inBounds(c.r) &&
            nodeRects.every((n) => n.id === id || !overlap(c.r, inflate(n, 4))),
        ).length;
        items.push({ id, cands, fitCount });
      });
      items.sort((a, b) => a.fitCount - b.fitCount); // sabse kam option wala pehle — jagah pakki

      const placed: R[] = [];
      const next: Partial<Record<NodeId, CardPlace>> = {};
      for (const it of items) {
        const fits = (r: R) =>
          inBounds(r) &&
          nodeRects.every(
            (n) => n.id === it.id || !overlap(r, inflate(n, 4)),
          ) &&
          placed.every((p) => !overlap(r, inflate(p, 6)));
        let chosen = it.cands.find((c) => fits(c.r));
        if (!chosen) {
          const inB = it.cands.filter((c) => inBounds(c.r));
          const pool = inB.length ? inB : it.cands;
          let best = Infinity;
          for (const c of pool) {
            let pen =
              (Math.max(0, M - c.r.x) +
                Math.max(0, M - c.r.y) +
                Math.max(0, c.r.x + c.r.w - (W - M)) +
                Math.max(0, c.r.y + c.r.h - (H - M))) *
              50;
            for (const n of nodeRects)
              if (n.id !== it.id) pen += area(c.r, n) * 2;
            for (const p of placed) pen += area(c.r, p) * 5;
            if (pen < best) {
              best = pen;
              chosen = c;
            }
          }
        }
        next[it.id] = { side: chosen!.side, align: chosen!.align };
        placed.push(chosen!.r);
      }
      if (JSON.stringify(next) !== JSON.stringify(cardSideRef.current)) {
        cardSideRef.current = next;
        setCardSide(next);
      }
    };
    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, [caseIdx, showAttacker, maxDone, animStep]);

  return (
    <div
      data-safe-area-inset-root
      className="min-h-screen bg-[var(--bg)] overflow-x-clip"
      style={{
        boxSizing: "border-box",
        paddingTop: "var(--safe-area-inset-top)",
      }}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 pb-10">
        {/* header */}
        <header className="flex flex-wrap items-end justify-between gap-2 pt-5 pb-4 border-b border-[var(--line)]">
          <div>
            <p className="text-xs font-bold tracking-widest text-[var(--primary)]">
              PAYMENT FLOW · JALDI (THE LATE) E-COMMERCE APP
            </p>
            <h1 className="text-[clamp(1.35rem,4vw,2rem)] font-extrabold leading-tight">
              {cs.title}
            </h1>
          </div>
          <span className="mono text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
            Case {caseIdx + 1} / {CASES.length} · {cs.tag}
          </span>
        </header>

        {/* case chips — mobile */}
        <div className="lg:hidden flex gap-2 overflow-x-auto no-scrollbar py-3 -mx-4 px-4">
          {CASES.map((c, i) => (
            <button
              key={i}
              onClick={() => pickCase(i)}
              className={`shrink-0 text-left text-[13px] font-semibold px-3 py-2 rounded-full border transition ${i === caseIdx ? "bg-[var(--primary)] text-white border-[var(--primary)]" : "bg-white text-[var(--ink)] border-[var(--line)]"}`}
            >
              {i + 1}. {c.title}
            </button>
          ))}
        </div>

        <div className="lg:grid lg:grid-cols-[230px_1fr] lg:gap-5 lg:pt-5">
          {/* case list — desktop */}
          <nav className="hidden lg:block">
            <ol className="space-y-1">
              {CASES.map((c, i) => (
                <li key={i}>
                  <button
                    onClick={() => pickCase(i)}
                    className={`w-full flex items-center gap-2.5 text-left px-3 py-2.5 rounded-xl text-[13.5px] font-semibold transition ${i === caseIdx ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "text-[var(--ink)] hover:bg-slate-50"}`}
                  >
                    <span
                      className={`shrink-0 w-6 h-6 rounded-full text-[11px] grid place-items-center font-bold ${i === caseIdx ? "bg-[var(--primary)] text-white" : "bg-slate-100 text-[var(--muted)]"}`}
                    >
                      {i + 1}
                    </span>
                    <span className="[overflow-wrap:anywhere]">{c.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <main className="min-w-0">
            {/* controls */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                onClick={playing ? pause : play}
                className="inline-flex items-center gap-2 bg-[var(--primary)] text-white font-bold text-sm px-5 py-2.5 rounded-full shadow hover:brightness-110 active:scale-95 transition"
              >
                {playing ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {playing
                  ? "Pause"
                  : finished
                    ? "Replay"
                    : animStep !== null
                      ? "Resume"
                      : completed > 0
                        ? "Play aage"
                        : "Play"}
              </button>
              <button
                onClick={back}
                disabled={completed === 0 && animStep === null}
                className="inline-flex items-center gap-1 font-semibold text-sm px-4 py-2.5 rounded-full border border-[var(--line)] disabled:opacity-40 hover:bg-slate-50 active:scale-95 transition"
              >
                <ChevronLeft className="w-4 h-4" /> Peeche
              </button>
              <button
                onClick={next}
                disabled={finished}
                className="inline-flex items-center gap-1 font-semibold text-sm px-4 py-2.5 rounded-full border border-[var(--line)] disabled:opacity-40 hover:bg-slate-50 active:scale-95 transition"
              >
                Agla step <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={reset}
                className="inline-flex items-center gap-1 font-semibold text-sm px-4 py-2.5 rounded-full border border-[var(--line)] hover:bg-slate-50 active:scale-95 transition"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
              <span className="mono text-xs text-[var(--muted)] ml-auto">
                Step {Math.min(completed + (animStep !== null ? 1 : 0), total)}{" "}
                / {total}
              </span>
            </div>

            {/* stage */}
            <section
              ref={stageRef}
              className="relative dotgrid rounded-3xl border border-[var(--line)] bg-white aspect-[4/4.4] sm:aspect-[800/440] overflow-hidden"
            >
              <svg
                viewBox="0 0 800 440"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
              >
                <defs>
                  {(["normal", "success", "fail", "warn"] as Tone[]).map(
                    (t) => (
                      <marker
                        key={t}
                        id={`arr-${t}`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="7"
                        markerHeight="7"
                        orient="auto-start-reverse"
                      >
                        <path d="M0 0L10 5L0 10z" fill={TONE[t]} />
                      </marker>
                    ),
                  )}
                  <marker
                    id="arr-faint"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M0 0L10 5L0 10z" fill="#c3cede" />
                  </marker>
                </defs>
                {cs.steps.map((s, i) => {
                  const tone = s.tone ?? "normal";
                  const done = i < completed;
                  const active = i === animStep;
                  const { d, len } = paths[i];
                  return (
                    <g key={`${caseIdx}-${i}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke="#c3cede"
                        strokeWidth="2"
                        strokeDasharray="2 7"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        markerEnd={
                          done || active ? undefined : "url(#arr-faint)"
                        }
                      />
                      {(done || active) && (
                        <path
                          d={d}
                          fill="none"
                          stroke={TONE[tone]}
                          strokeWidth={3 / stageScale}
                          strokeLinecap="round"
                          strokeDasharray={
                            active ? `${len * progress} ${len}` : undefined
                          }
                          markerEnd={
                            done || progress > 0.92
                              ? `url(#arr-${tone})`
                              : undefined
                          }
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* nodes */}
              {(Object.keys(NODES) as NodeId[]).map((id) => {
                if (id === "attacker" && !showAttacker) return null;
                const nd = NODES[id];
                const active = activeNodes.includes(id);
                const isDest =
                  currentStep?.to === id &&
                  (animStep !== null || completed > 0);
                const showTip =
                  isDest && animStep === null && completed > 0 && !!currentStep;
                const tipTone = currentStep?.tone ?? "normal";
                const TipIcon =
                  tipTone === "fail"
                    ? XCircle
                    : tipTone === "warn"
                      ? AlertTriangle
                      : tipTone === "success"
                        ? CheckCircle2
                        : Info;
                // har node ka apna check-card — usi box ke side me chipka, ek baar aaya to stuck
                const nodeSteps = cs.steps
                  .map((s, i) => ({ s, i }))
                  .filter(({ s }) => s.from === id || s.to === id);
                const shownSteps = nodeSteps.filter(
                  ({ i }) => i < maxDone || i === animStep,
                );
                const doneCount = shownSteps.filter(
                  ({ i }) => i < maxDone,
                ).length;
                const place: CardPlace = cardSide[id] ?? {
                  side: nd.x > 560 ? "left" : "right",
                  align: "center",
                };
                const nodeCard =
                  shownSteps.length > 0 ? (
                    <div
                      className={`absolute z-40 ${SIDE_CLS[place.side][place.align]}`}
                    >
                      <div
                        ref={(el) => {
                          cardRefs.current[id] = el;
                        }}
                        className="check-card w-[138px] sm:w-[198px] max-h-[148px] sm:max-h-[196px] overflow-y-auto no-scrollbar rounded-xl border border-[var(--line)] bg-white shadow-xl p-2 text-left"
                      >
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[11px] font-extrabold">
                            {nd.name}
                          </span>
                          <span className="mono text-[10px] text-[var(--muted)]">
                            {doneCount}/{nodeSteps.length}
                          </span>
                        </div>
                        <ol className="mt-0.5 divide-y divide-slate-100">
                          {shownSteps.map(({ s, i }) => {
                            const state = i === animStep ? "now" : "done";
                            const tone = s.tone ?? "normal";
                            const DoneIcon =
                              tone === "fail"
                                ? XCircle
                                : tone === "warn"
                                  ? AlertTriangle
                                  : CheckCircle2;
                            return (
                              <li key={i}>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    jumpStep(i);
                                  }}
                                  className={`w-full flex items-center gap-1.5 text-left px-1 py-[4px] sm:py-[5px] text-[10.5px] sm:text-[12px] rounded-md transition ${state === "now" ? "bg-[var(--primary-soft)]" : "hover:bg-slate-50"}`}
                                >
                                  {state === "done" ? (
                                    <DoneIcon
                                      className="w-3.5 h-3.5 shrink-0"
                                      style={{ color: TONE[tone] }}
                                    />
                                  ) : (
                                    <span className="shrink-0 w-3.5 h-3.5 grid place-items-center">
                                      <span
                                        className="w-2 h-2 rounded-full animate-pulse"
                                        style={{ background: TONE[tone] }}
                                      />
                                    </span>
                                  )}
                                  <span className="[overflow-wrap:anywhere] leading-tight font-semibold">
                                    {s.label}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    </div>
                  ) : null;
                return (
                  <div
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={nd.name}
                    ref={(el) => {
                      nodeRefs.current[id] = el;
                    }}
                    onMouseEnter={() => setHoverNode(id)}
                    onFocus={() => setHoverNode(id)}
                    onClick={() => setHoverNode(id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setHoverNode(id);
                      }
                    }}
                    className="node-wrap absolute -translate-x-1/2 -translate-y-1/2 w-[84px] sm:w-[148px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                    style={{
                      left: `${(nd.x / 800) * 100}%`,
                      top: `${(nd.y / 440) * 100}%`,
                    }}
                  >
                    <div
                      className={`node-card relative rounded-2xl border bg-white px-2 py-2.5 sm:px-3 sm:py-3 text-center ${active ? "node-active border-[var(--primary)]" : "border-[var(--line)]"}`}
                    >
                      <span className="absolute -top-2 -left-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[var(--ink)] text-white text-[10px] sm:text-[11px] font-bold grid place-items-center">
                        {nd.n}
                      </span>
                      <nd.Icon
                        className={`mx-auto w-6 h-6 sm:w-8 sm:h-8 ${id === "attacker" ? "text-[var(--fail)]" : "text-[var(--primary)]"}`}
                        strokeWidth={1.8}
                      />
                      <span className="block mt-1 text-[11px] sm:text-sm font-bold leading-tight">
                        {nd.name}
                      </span>
                      <span className="hidden sm:block text-[11px] text-[var(--muted)]">
                        {nd.sub}
                      </span>
                    </div>
                    {showTip &&
                      currentStep &&
                      (() => {
                        const align =
                          nd.x < 220 ? "left" : nd.x > 580 ? "right" : "center";
                        return (
                          <span
                            className={`node-tip absolute bottom-full mb-[-6px] z-50 inline-flex items-center justify-center gap-1.5 w-max max-w-[168px] sm:max-w-[260px] text-center leading-snug text-[12px] sm:text-[13px] font-bold text-white px-3 py-1.5 rounded-xl shadow-xl ${align === "left" ? "left-0" : align === "right" ? "right-0" : "left-1/2"}`}
                            style={{
                              background: TONE[tipTone],
                              translate: align === "center" ? "-50% 0" : "0 0",
                              transformOrigin:
                                align === "left"
                                  ? "bottom left"
                                  : align === "right"
                                    ? "bottom right"
                                    : "bottom center",
                            }}
                          >
                            <TipIcon className="w-4 h-4 shrink-0" />
                            <span className="[overflow-wrap:anywhere]">
                              {currentStep.label}
                            </span>
                            <span
                              className={`absolute -bottom-[5px] w-2.5 h-2.5 rotate-45 rounded-[2px] ${align === "left" ? "left-5" : align === "right" ? "right-5" : "left-1/2 -translate-x-1/2"}`}
                              style={{ background: TONE[tipTone] }}
                            />
                          </span>
                        );
                      })()}
                    {nodeCard}
                  </div>
                );
              })}
            </section>

            {/* node info on hover */}
            <p
              key={hoverNode}
              className="fade-up mt-3 text-[13px] text-[var(--muted)] min-h-[20px]"
            >
              <b className="text-[var(--ink)]">
                {NODES[hoverNode].n}. {NODES[hoverNode].name}
              </b>{" "}
              — {NODES[hoverNode].info}
            </p>

            {/* progress dots */}
            <div className="mt-3 flex gap-1.5">
              {cs.steps.map((s, i) => (
                <button
                  key={i}
                  onClick={() => jumpStep(i)}
                  aria-label={`Step ${i + 1}: ${s.label}`}
                  className="h-2 flex-1 rounded-full transition-all"
                  style={{
                    background:
                      i < completed
                        ? TONE[s.tone ?? "normal"]
                        : i === animStep
                          ? TONE[s.tone ?? "normal"]
                          : "#e2e8f0",
                    opacity: i === animStep ? 0.45 + progress * 0.55 : 1,
                  }}
                />
              ))}
            </div>

            {/* narration */}
            <section
              key={`${caseIdx}-${completed}-${animStep}`}
              className="fade-up mt-4 rounded-2xl border border-[var(--line)] p-4 sm:p-5"
            >
              {currentStep ? (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold">
                    <span>
                      {NODES[currentStep.from].n}.{" "}
                      {NODES[currentStep.from].name}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[var(--muted)]" />
                    <span>
                      {NODES[currentStep.to].n}. {NODES[currentStep.to].name}
                    </span>
                    <span
                      className="ml-1 px-2 py-0.5 rounded-full text-white text-[11px]"
                      style={{ background: TONE[currentStep.tone ?? "normal"] }}
                    >
                      {currentStep.label}
                    </span>
                  </div>
                  <p className="mt-2 text-[15px] leading-relaxed">
                    {currentStep.note}
                  </p>
                  {currentStep.payload && (
                    <p className="mono mt-3 inline-block text-[12px] sm:text-[13px] bg-slate-50 border border-[var(--line)] rounded-lg px-3 py-1.5 [overflow-wrap:anywhere]">
                      {currentStep.payload}
                    </p>
                  )}
                  {finished && (
                    <p className="mt-3 flex flex-wrap items-center gap-3 text-sm font-bold text-[var(--success)]">
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-4 h-4" /> Case khatam
                      </span>
                      {caseIdx < CASES.length - 1 && (
                        <button
                          onClick={() => pickCase(caseIdx + 1)}
                          className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline"
                        >
                          Agla case: {CASES[caseIdx + 1].title}{" "}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-[15px] leading-relaxed">
                  <b>1. User</b> se shuru hoga. <b>Play</b> dabao — poora flow
                  ek baar chalega, phir ruk jayega. Ya <b>Agla step</b> se ek-ek
                  karke dekho. Kisi bhi box pe hover karo, uski info dikhegi.
                </p>
              )}
            </section>

            <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t-[3px] border-dashed border-slate-300 inline-block" />{" "}
                hona baaki
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t-[3px] border-[var(--primary)] inline-block" />{" "}
                ho gaya
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> auto-play nahi — tumhare click
                pe chalega
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> webhook = gateway →
                Jaldi Backend
              </span>
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5" /> redirect = gateway → user →
                Jaldi app
              </span>
            </p>
          </main>
        </div>
      </div>
    </div>
  );
}
