// The directory keeps every filter in the address, so a refresh or a shared
// link shows the same list. Default values are left out of the address.

export const DEFAULT_SORT = "fee";
const SORTS = ["fee", "rating", "recommended"];

export const emptyFilters = {
  q: "",
  category: "",
  locality: "",
  area: "",
  lat: "",
  lon: "",
  experience: "",
  fee: "",
  verified: false,
  availableOnly: true,
  sort: DEFAULT_SORT,
};

export function parseFilters(searchParams) {
  const sort = searchParams.get("sort");
  return {
    // "service" is the old name of "q" and still works in shared links.
    q: searchParams.get("q") ?? searchParams.get("service") ?? "",
    category: searchParams.get("category") || "",
    locality: searchParams.get("locality") || "",
    area: searchParams.get("area") || "",
    lat: searchParams.get("lat") || "",
    lon: searchParams.get("lon") || "",
    experience: searchParams.get("experience") || "",
    fee: searchParams.get("fee") || "",
    verified: searchParams.get("verified") === "1" || searchParams.get("verified") === "true",
    availableOnly: searchParams.get("available") !== "all",
    sort: SORTS.includes(sort) ? sort : DEFAULT_SORT,
  };
}

export function filtersToParams(filters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.locality.trim()) params.set("locality", filters.locality);
  if (filters.area) params.set("area", filters.area);
  if (filters.lat !== "" && filters.lon !== "") {
    params.set("lat", String(filters.lat));
    params.set("lon", String(filters.lon));
  }
  if (filters.experience) params.set("experience", filters.experience);
  if (filters.fee !== "") params.set("fee", filters.fee);
  if (filters.verified) params.set("verified", "1");
  if (!filters.availableOnly) params.set("available", "all");
  if (filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  return params;
}

// Number of filters that differ from the defaults, shown on the Filters button.
export function activeFilterCount(filters) {
  let count = 0;
  if (filters.q.trim()) count += 1;
  if (filters.category) count += 1;
  if (filters.locality.trim()) count += 1;
  if (filters.experience) count += 1;
  if (filters.fee !== "") count += 1;
  if (filters.verified) count += 1;
  if (!filters.availableOnly) count += 1;
  if (filters.sort !== DEFAULT_SORT) count += 1;
  return count;
}

export function buildDirectoryUrl({ category = "", q = "", locality = "", place = null } = {}) {
  const params = filtersToParams({
    ...emptyFilters,
    category,
    q,
    locality,
    area: place?.area || "",
    lat: place ? place.latitude : "",
    lon: place ? place.longitude : "",
  });
  const text = params.toString();
  return text ? `/workers?${text}` : "/workers";
}
