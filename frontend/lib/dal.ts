import 'server-only'
import { cache } from 'react';
import { cookies } from 'next/headers';


export const verfyDashboard = cache(async () => {
    const cookieS = await cookies();

    const token = cookieS.get('access_token')?.value;
    if (!token)
        return null;

    const res = await fetch("http://localhost:9000/api/v1/guard/auth",{
        headers: { Cookie: `access_token=${token}` },
        cache: 'no-store'
    });

    console.log(res);
    if (!res.ok) return null;

    return res.json();
})