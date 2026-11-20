import { extractCoordinates } from "../utils/coordinates";


export async function resolveCoordinates(
  googleMapUrl: string
): Promise<[number, number] | null> {
  if (!googleMapUrl) {
    return null;
  }

  const directCoordinates = extractCoordinates(googleMapUrl);
  if (directCoordinates) {
    return directCoordinates;
  }

  try {
    const response = await fetch(googleMapUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    return extractCoordinates(response.url);
  } catch (error) {
    return null;
  }
}