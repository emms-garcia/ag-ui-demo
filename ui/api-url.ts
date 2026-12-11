// A trailing slash in API_URL would double the slash in every path built from it.
export const apiUrl = (process.env.API_URL ?? "http://localhost:8010").replace(/\/+$/, "");
