export type WeatherProviderResult =
  | { ok: true; source: string; highF: number; lowF: number; rainChance: number; windMph: number; humidity: number }
  | { ok: false; error: "not_configured" | "unavailable" };

export async function getTomorrowWeather(): Promise<WeatherProviderResult> {
  if (!process.env.WEATHER_API_KEY || !process.env.WEATHER_API_BASE_URL) {
    return { ok: false, error: "not_configured" };
  }
  return { ok: false, error: "unavailable" };
}
