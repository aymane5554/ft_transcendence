
export async function logout()
{
    const response = await fetch('http://localhost:4000/auth/logout', {credentials: 'include'});

    return response;
}