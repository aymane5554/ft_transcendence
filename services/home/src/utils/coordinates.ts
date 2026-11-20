
export function extractCoordinates(candidateUrl: string): [number, number] | null {
    if (!candidateUrl)
        return null;

    let url = candidateUrl;

    try {
        url = decodeURIComponent(candidateUrl);
    } catch {}

    let latitude: number;
    let longitude: number;

    // Format: @latitude,longitude
    const atIndex = url.indexOf("@");

    if (atIndex !== -1) {
        const coordinates = url.slice(atIndex + 1).split(",");

        latitude = Number(coordinates[0]);
        longitude = Number(coordinates[1]);

        if (coordinates[0]?.trim() && coordinates[1]?.trim())
            return [latitude, longitude];
    }

    // Format: !3dlatitude!4dlongitude
    const latIndex = url.indexOf("!3d");
    const lonIndex = url.indexOf("!4d");

    if (latIndex !== -1 && lonIndex > latIndex) {
        const latitudeText = url.slice(latIndex + 3, lonIndex);
        const longitudeText = url.slice(lonIndex + 3).split("!")[0];

        latitude = Number(latitudeText);
        longitude = Number(longitudeText);

        if (latitudeText.trim() && longitudeText.trim())
            return [latitude, longitude];
    }

    // Format: ?q=latitude,longitude
    try {
        const parsedUrl = new URL(url);
        const coordinates = parsedUrl.searchParams.get("q");

        if (coordinates) {
            const parts = coordinates.split(",");

            latitude = Number(parts[0]);
            longitude = Number(parts[1]);

            if (parts.length === 2 && parts[0].trim() && parts[1].trim())
                return [latitude, longitude];
        }
    } catch {}

    return null;
}

export function isValidCoordinates(latitude: number, longitude: number): boolean {
    return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 && latitude <= 90 &&
        longitude >= -180 && longitude <= 180
    );
}