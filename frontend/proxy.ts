import { NextResponse, type NextRequest } from 'next/server';

export const config = {
    matcher: [
        '/login-admin', '/admin', '/admin/users', '/admin/pharmacies', '/admin/products', '/admin/analytics', '/admin/admins', '/admin/Public_api_clients',
        '/login', '/register', '/forgot-password', '/onbroading', '/reset-password',
        '/chat',
        '/dashboard', '/dashboard/stock', '/dashboard/schedule', '/dashboard/guard',
        '/profile', '/profile/pharmacy'
    ]
}

const adminPages = [
    '/admin',
    '/admin/users',
    '/admin/pharmacies',
    '/admin/products',
    '/admin/analytics',
    '/admin/admins',
    '/admin/Public_api_clients'
];

const authPages = [
    '/login',
    '/register',
    '/forgot-password',
    '/onbroading',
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
    const homeUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`
    const adminUsersUrl = `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}/admin/users`

    if (!token) {
        if (isAuthPath || isAdminLoginPath)
            return NextResponse.next()
        if (isAdminPath)
            return NextResponse.redirect(homeUrl)
        return NextResponse.redirect(homeUrl)
    }
    const adminApi = process.env.ADMIN_INTERNAL_URL ?? process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL
    const dashboardApi = process.env.DASHBOARD_INTERNAL_API ?? process.env.NEXT_PUBLIC_DASHBOARD_API
    const authApi = process.env.AUTH_INTERNAL_URL ?? process.env.NEXT_PUBLIC_AUTH_BACKEND_URL
    const chatApi = process.env.CHAT_INTERNAL_URL ?? process.env.NEXT_PUBLIC_CHAT_BACKEND
    const profileApi = process.env.PROFILES_INTERNAL_URL ?? process.env.NEXT_PUBLIC_PROFILES_URL
    const verifyUrl = (isAdminPath || isAdminLoginPath) ?
        `${adminApi}/admin/verify-token`
    : isDashboardPath ?
        `${dashboardApi}/guard/auth`
    : isChatPath ?
        `${chatApi}/authenticate`
    : isProfileUserPath ?
        `${profileApi}/profile/user/user_available`
    : isProfilePharmacyPath ?
        `${profileApi}/profile/pharmacy/is_pharmacy_available`
    :
        `${authApi}/auth/verify-token`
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
        if (isProfilePharmacyPath) {
            const data = await response.json()
            return NextResponse.redirect( homeUrl + '?error=' + data.message )
        }
        return NextResponse.redirect(homeUrl)
    } catch {
        if (isAuthPath || isAdminLoginPath)
            return NextResponse.next()
        return NextResponse.redirect(homeUrl)
    }
}
