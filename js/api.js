export const OPENWEATHERMAP_API_KEY = "d0888c375963b506d04123d5265b64d5";
export const OPENWEATHERMAP_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
export const OPENWEATHERMAP_ICON_URL = "https://openweathermap.org/img/wn";

export async function fetchWeather(city) {
  const url = new URL(OPENWEATHERMAP_BASE_URL);
  url.searchParams.set("q", city);
  url.searchParams.set("appid", OPENWEATHERMAP_API_KEY);
  url.searchParams.set("units", "metric");

  let response;
  try {
    response = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  } catch {
    throw new Error("Network error. Please check your connection.");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The weather API returned invalid JSON.");
  }

  if (!response.ok || Number(data.cod) !== 200) {
    throw new Error(data?.message || `Weather request failed (${response.status})`);
  }

  return data;
}
