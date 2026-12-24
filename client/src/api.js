const endpoint = `${import.meta.env.VITE_API_URL || ""}/api/applications`;

async function request(path = "", options = {}) {
  const response = await fetch(`${endpoint}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Request failed");
  }
  return response.status === 204 ? null : response.json();
}

export const applicationsApi = {
  list: () => request(),
  create: (application) =>
    request("", { method: "POST", body: JSON.stringify(application) }),
  update: (id, application) =>
    request(`/${id}`, { method: "PATCH", body: JSON.stringify(application) }),
  remove: (id) => request(`/${id}`, { method: "DELETE" }),
};
