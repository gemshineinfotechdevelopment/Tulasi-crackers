import { useEffect, useRef, useState, useCallback } from "react";
import { getOrders } from "@/lib/api";
import { toast } from "sonner";

export const ADMIN_ORDERS_UPDATED_EVENT = "admin-orders-updated";

// Module-level deduplication so AdminSidebar + AdminNavbar never double-toast the same order
const toastedOrderIds = new Set<string>();
let baselineInitialized = false;

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio context restrictions if user hasn't interacted yet
  }
}

export function notifyAdminOrdersUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(ADMIN_ORDERS_UPDATED_EVENT));
  }
}

export function useAdminOrderNotifications() {
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const mountedRef = useRef(true);

  const pollOrders = useCallback(async () => {
    try {
      const data = (await getOrders()) as any[];
      if (!mountedRef.current || !Array.isArray(data)) return;

      const sorted = [...data].sort(
        (a: any, b: any) =>
          (b.createdAt ? new Date(b.createdAt).getTime() : 0) -
          (a.createdAt ? new Date(a.createdAt).getTime() : 0)
      );

      const pending = sorted.filter(
        (o) => !o.approved && String(o.status || "").toLowerCase() !== "cancelled"
      );

      setLatestOrders(sorted);
      setPendingOrdersCount(pending.length);

      if (!baselineInitialized) {
        sorted.forEach((o) => {
          const oid = String(o._id || o.id || o.orderNumber || "");
          if (oid) toastedOrderIds.add(oid);
        });
        baselineInitialized = true;
        return;
      }

      // Announce genuinely new pending orders once
      pending.forEach((o) => {
        const oid = String(o._id || o.id || o.orderNumber || "");
        if (oid && !toastedOrderIds.has(oid)) {
          toastedOrderIds.add(oid);
          const total = Math.round(
            Number(o.subtotal || 0) + (Number(o.packingCharge) || 0)
          );
          playNotificationChime();
          toast.info(`New Order #${o.orderNumber || oid.slice(-6)} received`, {
            description: `${o.customerName || "Customer"} • ₹${total.toLocaleString("en-IN")}`,
            duration: 6000,
          });
        }
      });
    } catch {
      // Silent fail on transient background poll
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    pollOrders();

    const interval = setInterval(() => {
      if (!document.hidden) pollOrders();
    }, 6000);

    const onFocus = () => pollOrders();
    const onUpdated = () => pollOrders();

    window.addEventListener("focus", onFocus);
    window.addEventListener(ADMIN_ORDERS_UPDATED_EVENT, onUpdated);

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener(ADMIN_ORDERS_UPDATED_EVENT, onUpdated);
    };
  }, [pollOrders]);

  return { pendingOrdersCount, latestOrders, refreshOrders: pollOrders };
}
