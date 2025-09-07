const KEY = "mqtt_studio_v1";

export function loadAll() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export function saveAll(projects) {
  try {
    localStorage.setItem(KEY, JSON.stringify(projects));
  } catch (e) {
    console.error(e);
  }
}
