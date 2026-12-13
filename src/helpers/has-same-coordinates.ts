interface Coordinates {
  latitude: number;
  longitude: number;
}

export const hasSameCoordinates = (place: Coordinates, other: Coordinates): boolean =>
  place.latitude === other.latitude && place.longitude === other.longitude;
