import { NextResponse, type NextRequest } from 'next/server';

export const config = {
    matcher: [
        '/login-admin', '/admin', '/admin/users', '/admin/pharmacies', '/admin/products', '/admin/analytics', '/admin/admins',
        '/login', '/register', '/forgot-password', '/onboarding', '/reset-password',
        '/chat',
        '/dashboard', '/dashboard/stock', '/dashboard/schedule', '/dashboard/guard',
        '/profile'
    ]
}

const adminPages = [
    '/admin/users',
    '/admin/pharmacies',
    '/admin/products',
    '/admin/analytics',
    '/admin/admins'
];

const authPages = [
    '/login',
    '/register',
    '/forgot-password',
    '/onboarding',
    '/reset-password'
]

const pharmacyPages = [
    '/dashboard',
    '/dashboard/stock',
    '/dashboard/schedule',
    '/dashboard/guard',
]

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl
    const isDashboardPath = pharmacyPages.includes(pathname)
    const isAdminPath = adminPages.includes(pathname)
    const isAuthPath = authPages.includes(pathname)
    const isProfileUserPath = pathname === '/profile'
    const isProfilePharmacyPath = pathname === '/profile/pharmacy'
    const isChatPath = pathname === '/chat'
    const isAdminLoginPath = pathname === '/login-admin'
    const token = request.cookies.get('access_token')?.value
    const loginUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/login`
    const loginAdminUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/login-admin`
    const homeUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/`
    const adminUsersUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/admin/users`

    if (!token) {
        if (isAuthPath || isAdminLoginPath)
            return NextResponse.next()
        if (isAdminPath)
            return NextResponse.redirect(loginAdminUrl)
        return NextResponse.redirect(loginUrl)
    }
    const adminApi = process.env.ADMIN_INTERNAL_URL ?? process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL
    const dashboardApi = process.env.DASHBOARD_INTERNAL_API ?? process.env.NEXT_PUBLIC_DASHBOARD_API
    const authApi = process.env.AUTH_INTERNAL_URL ?? process.env.NEXT_PUBLIC_AUTH_BACKEND_URL
    const verifyUrl = (isAdminPath || isAdminLoginPath) ?
        `${adminApi}/admin/verify-token`
    : isDashboardPath ?
        `${process.env.NEXT_PUBLIC_DASHBOARD_API}/guard/auth`
    : isChatPath ?
        `${process.env.NEXT_PUBLIC_CHAT_BACKEND}/authenticate`
    : isProfileUserPath ?
        `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/user/user_available`
    : isProfilePharmacyPath ?
        `${process.env.NEXT_PUBLIC_PROFILES_URL}/profile/pharmacy/is_pharmacy_available`
    :
        `${authApi}/auth/verify-token`
    console.log(verifyUrl)
    try {
        const response = await fetch(verifyUrl, {
            method: 'GET',
            headers: { Cookie: `access_token=${token}` }
        })
        if (response.ok) {
            if (isAdminLoginPath)
                return NextResponse.redirect(adminUsersUrl)
            if (isAuthPath)
                return NextResponse.redirect(homeUrl)
            return NextResponse.next()
        }
        if (isAuthPath || isAdminLoginPath)
            return NextResponse.next()

        if (isAdminPath)
            return NextResponse.redirect(loginAdminUrl)
        return NextResponse.redirect(loginUrl)
    } catch {
        if (isAuthPath)
            return NextResponse.next()
        return NextResponse.redirect(loginUrl)
    }
}
