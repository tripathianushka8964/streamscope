/**
 * Vanilla JS API helper module for talking to the Django backend.
 * Keeping fetch calls in one place makes the React components clean and beginner-friendly.
 */
window.StreamScopeAPI = {
  async request(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  },

  getOverview() {
    return this.request("/api/overview/");
  },

  getFilters() {
    return this.request("/api/filters/");
  },

  getTitles(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        qs.set(key, value);
      }
    });
    return this.request(`/api/titles/?${qs.toString()}`);
  },

  getMLInfo() {
    return this.request("/api/ml/info/");
  },

  predictType(payload) {
    return this.request("/api/ml/predict/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getFigures() {
    return this.request("/api/figures/");
  },
};
