import "server-only"
import { cookies } from "next/headers"

export type HomeData = {
    userRole: string | null;
    pharmacyRequest: "pending" | "accepted" | null;
    pharmacyCount: number;
    listedProducts: number;
};

const fallback: HomeData = {
    userRole: null,
    pharmacyRequest: null,
    pharmacyCount: 0,
    listedProducts: 0,
};

export async function getHomeData(): Promise<HomeData> {
    try {
        const token = (await cookies()).get("access_token")?.value;
        const homeApi = process.env.HOME_INTERNAL_URL ?? process.env.API_URL;
        const res = await fetch(`${homeApi}/api/home`, {
            headers: token ? { Cookie: `access_token=${token}` } : {},
            cache: "no-store",
        });

        if (!res.ok) return fallback;
        return await res.json();
    } catch(err) {
        console.log(err)
        return fallback;
    }
}