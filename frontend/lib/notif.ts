import { set_toast } from "@/utils/toast";

export async function getSubscriptionState(listedProductId: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_NOTIF_URL}/products/${listedProductId}/watch`,
      { credentials: "include" },
    );
    const data = await res.json();
    if (!res.ok) {
      return;
    }
    return data;
  } catch (error) {
    console.log(error);
    set_toast("notif server error", 0);
  }
}
export async function subscribe(listedProductId: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_NOTIF_URL}/products/${listedProductId}/watch`,
      {
        method: "POST",
        credentials: "include",
      },
    );
    const data = await res.json();
    if (!res.ok) {
      set_toast("you have to login first", 0);
      return;
    }
    return data;
  } catch (error) {
    console.log(error);
    set_toast("notif sub server error", 0);
  }
}
export async function unsubscribe(listedProductId: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_NOTIF_URL}/products/${listedProductId}/watch`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    const data = await res.json();
    if (!res.ok) {
      set_toast(data.message ?? "cant unsubscribe", 0);
      return;
    }
    return data;
  } catch {
    set_toast("notif unsub server error", 0);
  }
}

export async function mark_as_read(): Promise<boolean> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_NOTIF_URL}/notifications/read`,
      {
        method: "PATCH",
        credentials: "include",
      },
    );
    if (!res.ok) {
      const data = await res.json();
      set_toast(data.message ?? "failed to make notif as read", 0);
      return false;
    }
    return true;
  } catch {
    set_toast("failed to make notif as read", 0);
    return false;
  }
}
