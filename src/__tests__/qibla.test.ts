// A simple function to calculate Qibla, extracted from the component for testability.
function calculateQiblaDirection(lat: number, lon: number): number {
    const KAABA_LAT = 21.4225;
    const KAABA_LON = 39.8262;

    const toRadians = (degrees: number) => degrees * (Math.PI / 180);
    const toDegrees = (radians: number) => radians * (180 / Math.PI);

    const userLatRad = toRadians(lat);
    const kaabaLatRad = toRadians(KAABA_LAT);
    const lonDiffRad = toRadians(KAABA_LON - lon);

    const y = Math.sin(lonDiffRad) * Math.cos(kaabaLatRad);
    const x = Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
              Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(lonDiffRad);
    
    let direction = toDegrees(Math.atan2(y, x));
    direction = (direction + 360) % 360; // Normalize to 0-360
    return direction;
}


describe('Qibla Calculation', () => {
  it('calculates the correct Qibla direction for Jakarta, Indonesia', () => {
    // Coordinates for Jakarta
    const jakartaLat = -6.2088;
    const jakartaLon = 106.8456;
    // Expected direction is approximately 295 degrees
    const expectedDirection = 295;
    const calculatedDirection = calculateQiblaDirection(jakartaLat, jakartaLon);
    
    // Allow for a small tolerance in the calculation
    expect(calculatedDirection).toBeCloseTo(expectedDirection, 0);
  });

  it('calculates the correct Qibla direction for New York, USA', () => {
    // Coordinates for New York
    const nyLat = 40.7128;
    const nyLon = -74.0060;
    // Expected direction is approximately 58 degrees
    const expectedDirection = 58.5;
    const calculatedDirection = calculateQiblaDirection(nyLat, nyLon);
    
    expect(calculatedDirection).toBeCloseTo(expectedDirection, 0);
  });
});
