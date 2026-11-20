import { ADMIN_CONTAINER_URL , SEND_ANALYTICS_KEY} from "../config/config";

export async function notifyAnalytics() {
  try {
    const res = await fetch(`${ADMIN_CONTAINER_URL}/admin/analytics`, {
      method: "POST",
      headers: { "send-analytics-key": SEND_ANALYTICS_KEY ?? "" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Analytics responded with status", res.status);
  } catch (err) {
    console.error("Analytics server error:", err);
  }
}
