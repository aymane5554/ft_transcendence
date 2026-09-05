import 'server-only'
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const verfyDashboard = cache(async () => {
    try {
        const cookieS = await cookies();
        const token = cookieS.get('access_token')?.value;
        
        if (!token) return null;
    
        const res = await fetch(`${process.env.NEXT_PUBLIC_DASHBOARD_API}/guard/auth`, {
            headers: { Cookie: `access_token=${token}` },
            cache: 'no-store'
        });
    
        const response = await res.json().catch(() => {});

        if (!res.ok) {
            const errorMessage = response.error.message || "Authentication failed";
            throw new Error(errorMessage);
        }
    
        return response;
    }
    catch (err: any) {
        console.error("Auth Error:", err.message);
        
        const encodedError = encodeURIComponent(err.message || 'An unknown error occurred');
        
        redirect(`/?error=${encodedError}`);
    }
});