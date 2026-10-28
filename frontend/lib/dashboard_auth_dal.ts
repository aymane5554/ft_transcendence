import 'server-only'
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const verfyDashboard = cache(async () => {
    const cookieS = await cookies();
    const token = cookieS.get('access_token')?.value;
    
    if (!token) return null;

    let errorMessage : string | null = null;
    let data : any = null;

    try {
    
        const dashboardApi = process.env.DASHBOARD_INTERNAL_API ?? process.env.NEXT_PUBLIC_DASHBOARD_API;
        const res = await fetch(`${dashboardApi}/guard/auth`, {
            headers: { Cookie: `access_token=${token}` },
            cache: 'no-store'
        });
    
        const response = await res.json();

        if (!res.ok) {
            errorMessage = response.error.message ?? response.message ?? "Authentication failed";
        }
        else
            data = response;
    }
    catch (err: any) {
        errorMessage = 'Somthing Went Wrong';
    }

    if (errorMessage)
        redirect(`/?error=${encodeURIComponent(errorMessage || "Somthing Went Wrong")}`);

    return data;
});