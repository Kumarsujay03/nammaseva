import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiList, FiMap, FiMapPin, FiRefreshCw, FiSearch, FiSliders, FiUserPlus } from "react-icons/fi";
import { averageRating, getReviews, getWorkers } from "../api/workers";
import { categories, categoryLabel, findCategoryForQuery, getCategory, workerMatchesCategory } from "../data/categories";
import { useLanguage } from "../i18n/LanguageContext";
import { demoWorkers } from "../data/demoWorkers";
import LocationSearch from "../components/LocationSearch";
import Overlay from "../components/Overlay";
import WorkerCard from "../components/WorkerCard";
import { Notice, WorkerCardSkeletons } from "../components/Ui";
import { activeFilterCount, emptyFilters, filtersToParams, parseFilters } from "../lib/directoryParams";
import { useMediaQuery } from "../lib/useMediaQuery";

function asList(value) {
  return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
}

function isAvailable(worker) {
  return worker.isDemo || (worker.availabilityStatus ?? "available") === "available";
}

function feeOf(worker) {
  return worker.consultationFee == null ? null : Number(worker.consultationFee);
}

export function filterWorkers(workers, filters, reviews) {
  const query = filters.q.trim().toLocaleLowerCase();
  const queryCategory = findCategoryForQuery(query);
  const selectedCategory = getCategory(filters.category);
  const areaQuery = (filters.area || filters.locality).trim();
  const isCitySearch = /^(tumakuru|tumkur|ತುಮಕೂರು)(,\s*karnataka)?$/i.test(areaQuery);
  const localityTerms = [areaQuery, filters.locality.trim()].filter(Boolean).map((term) => term.toLocaleLowerCase());

  const matching = workers.filter((worker) => {
    const text = [worker.name, worker.fullName, worker.profession, ...asList(worker.skills), ...asList(worker.serviceAreas)]
      .filter(Boolean).join(" ").toLocaleLowerCase();
    const matchesQuery = !query || text.includes(query) || (queryCategory && workerMatchesCategory(worker, queryCategory));
    const matchesCategory = !selectedCategory || workerMatchesCategory(worker, selectedCategory);
    const matchesLocality = !areaQuery || isCitySearch || asList(worker.serviceAreas).some((serviceArea) => {
      const normalizedArea = serviceArea.toLocaleLowerCase();
      return localityTerms.some((term) => normalizedArea.includes(term) || term.includes(normalizedArea));
    });
    const matchesExperience = !filters.experience || Number(worker.experience) >= Number(filters.experience);
    const matchesVerified = !filters.verified || worker.verified === true;
    const matchesAvailability = !filters.availableOnly || isAvailable(worker);
    const fee = feeOf(worker);
    const matchesFee = filters.fee === "" || (fee !== null && Number.isFinite(fee) && fee <= Number(filters.fee));
    return matchesQuery && matchesCategory && matchesLocality && matchesExperience && matchesVerified && matchesAvailability && matchesFee;
  });

  // Sort a copy; the list above may be the cached workers array itself.
  const sorted = [...matching];
  if (filters.sort === "fee") {
    sorted.sort((a, b) => (feeOf(a) ?? Number.POSITIVE_INFINITY) - (feeOf(b) ?? Number.POSITIVE_INFINITY));
  } else if (filters.sort === "rating") {
    const ratingOf = (worker) => averageRating(reviews, worker.id)?.average ?? Number.NEGATIVE_INFINITY;
    sorted.sort((a, b) => ratingOf(b) - ratingOf(a));
  }
  return sorted;
}

function FilterFields({ filters, update }) {
  const { t } = useLanguage();
  return (
    <>
      <label className="field">
        <span className="field-label">{t("maxVisitFee")}</span>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          max="500000"
          step="1"
          value={filters.fee}
          onChange={(event) => update({ fee: event.target.value }, { replace: true })}
          placeholder={t("anyFee")}
        />
        <small className="field-help">{t("visitFeeFilterHelp")}</small>
      </label>
      <label className="check-field">
        <input type="checkbox" checked={filters.availableOnly} onChange={(event) => update({ availableOnly: event.target.checked })} />
        <span>{t("availableOnly")}</span>
      </label>
      <label className="field">
        <span className="field-label">{t("experience")}</span>
        <select value={filters.experience} onChange={(event) => update({ experience: event.target.value })}>
          <option value="">{t("anyExperience")}</option>
          <option value="1">1+</option>
          <option value="3">3+</option>
          <option value="5">5+</option>
          <option value="10">10+</option>
        </select>
      </label>
      <label className="check-field">
        <input type="checkbox" checked={filters.verified} onChange={(event) => update({ verified: event.target.checked })} />
        <span>{t("verifiedOnly")}</span>
      </label>
      <label className="field">
        <span className="field-label">{t("sortResults")}</span>
        <select value={filters.sort} onChange={(event) => update({ sort: event.target.value })}>
          <option value="recommended">{t("anySort")}</option>
          <option value="fee">{t("sortFee")}</option>
          <option value="rating">{t("sortRating")}</option>
        </select>
      </label>
    </>
  );
}

export default function Directory() {
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [workers, setWorkers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [usingDemoWorkers, setUsingDemoWorkers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [sheetOpen, setSheetOpen] = useState(false);
  // What the inputs show while typing; the address follows with replace.
  const [keyword, setKeyword] = useState(filters.q);
  const [locality, setLocality] = useState(filters.locality);
  const written = useRef({ q: filters.q, locality: filters.locality });
  const filtersButtonRef = useRef(null);
  const loadToken = useRef(0);

  useEffect(() => {
    if (filters.q !== written.current.q) {
      written.current.q = filters.q;
      setKeyword(filters.q);
    }
    if (filters.locality !== written.current.locality) {
      written.current.locality = filters.locality;
      setLocality(filters.locality);
    }
  }, [filters.q, filters.locality]);

  const load = useCallback(() => {
    const token = loadToken.current + 1;
    loadToken.current = token;
    setLoading(true);
    setLoadError(false);
    Promise.all([getWorkers(), getReviews()])
      .then(([allWorkers, allReviews]) => {
        if (loadToken.current !== token) return;
        const approvedWorkers = allWorkers.filter((worker) => worker.status === "approved");
        const showDemoWorkers = approvedWorkers.length === 0;
        setWorkers(showDemoWorkers ? demoWorkers : approvedWorkers);
        setUsingDemoWorkers(showDemoWorkers);
        setReviews(allReviews);
      })
      .catch((error) => {
        if (loadToken.current !== token) return;
        if (error?.message?.startsWith("Supabase is not configured.")) {
          setWorkers(demoWorkers);
          setUsingDemoWorkers(true);
          return;
        }
        setLoadError(true);
      })
      .finally(() => {
        if (loadToken.current === token) setLoading(false);
      });
  }, []);

  useEffect(() => {
    load();
    return () => { loadToken.current += 1; };
  }, [load]);

  const update = useCallback((patch, { replace = false } = {}) => {
    setSearchParams(filtersToParams({ ...filters, ...patch }), { replace });
  }, [filters, setSearchParams]);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    categories.forEach((category) => {
      counts.set(category.id, workers.filter((worker) => workerMatchesCategory(worker, category)).length);
    });
    return counts;
  }, [workers]);

  const filteredWorkers = useMemo(() => filterWorkers(workers, filters, reviews), [workers, filters, reviews]);
  const filterCount = activeFilterCount(filters);

  function clearFilters() {
    setKeyword("");
    setLocality("");
    written.current = { q: "", locality: "" };
    setSearchParams(filtersToParams(emptyFilters), { replace: true });
  }

  function changeKeyword(value) {
    setKeyword(value);
    written.current.q = value;
    update({ q: value, category: "" }, { replace: true });
  }

  function chooseLocation(value, place) {
    setLocality(value);
    written.current.locality = value;
    update({
      locality: value,
      area: place?.area || "",
      lat: place ? String(place.latitude) : "",
      lon: place ? String(place.longitude) : "",
    }, { replace: true });
  }

  function toggleCategory(categoryId) {
    update({ category: filters.category === categoryId ? "" : categoryId, q: "" });
    setKeyword("");
    written.current.q = "";
  }

  const latitude = Number(filters.lat);
  const longitude = Number(filters.lon);
  const hasMapLocation = filters.lat !== "" && filters.lon !== "" && Number.isFinite(latitude) && Number.isFinite(longitude);
  const mapUrl = hasMapLocation
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.025}%2C${latitude - 0.018}%2C${longitude + 0.025}%2C${latitude + 0.018}&layer=mapnik&marker=${latitude}%2C${longitude}`
    : "https://www.openstreetmap.org/export/embed.html?bbox=77.06%2C13.28%2C77.18%2C13.39&layer=mapnik&marker=13.34%2C77.10";

  const filterFields = <FilterFields filters={filters} update={update} />;

  return (
    <div className="page-shell directory-shell">
      <section className="page-heading">
        <p className="eyebrow">{t("locationLine")}</p>
        <h1>{t("directoryTitle")}</h1>
        <p>{t("directoryCopy")}</p>
      </section>

      <form className="directory-search" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="search-field">
          <FiSearch />
          <input
            aria-label={t("keyword")}
            value={keyword}
            onChange={(event) => changeKeyword(event.target.value)}
            placeholder={t("servicePlaceholder")}
          />
        </label>
        <div className="search-field">
          <FiMapPin />
          <LocationSearch
            ariaLabel={t("locality")}
            value={locality}
            onChange={chooseLocation}
            placeholder={t("placePlaceholder")}
          />
        </div>
        <button type="submit" className="button button-primary">
          <FiSearch />
          <span>{t("findButton")}</span>
        </button>
      </form>

      <nav className="category-bar" aria-label={t("categories")}>
        <button
          type="button"
          className={`category-filter${filters.category ? "" : " is-active"}`}
          aria-pressed={!filters.category}
          onClick={() => toggleCategory("")}
        >
          {t("allServices")} <span className="count">{workers.length}</span>
        </button>
        {categories.map((category) => (
          <button
            type="button"
            key={category.id}
            className={`category-filter${filters.category === category.id ? " is-active" : ""}`}
            aria-pressed={filters.category === category.id}
            onClick={() => toggleCategory(category.id)}
          >
            <category.icon />
            {categoryLabel(category, language)}
            <span className="count">{categoryCounts.get(category.id) || 0}</span>
          </button>
        ))}
      </nav>

      <div className="directory-layout">
        {isDesktop && (
          <aside className="filters-panel" aria-label={t("filtersTitle")}>
            <h2 className="filters-heading">{t("filtersTitle")}</h2>
            {filterFields}
            <button type="button" className="button button-quiet" onClick={clearFilters}>{t("clearFilters")}</button>
          </aside>
        )}

        <section className="directory-results" aria-live="polite">
          <div className="results-toolbar">
            {!isDesktop && (
              <button
                ref={filtersButtonRef}
                type="button"
                className="button button-secondary filters-button"
                aria-expanded={sheetOpen}
                aria-controls="filters-sheet"
                onClick={() => setSheetOpen(true)}
              >
                <FiSliders />
                <span>{t("filtersButton", { count: filterCount })}</span>
              </button>
            )}
            {!loading && !loadError && <p className="result-count">{t("resultCount", { count: filteredWorkers.length })}</p>}
            <div className="view-toggle" role="group" aria-label={t("directoryView")}>
              <button type="button" className={viewMode === "list" ? "is-active" : ""} aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>
                <FiList />
                <span>{t("listView")}</span>
              </button>
              <button type="button" className={viewMode === "map" ? "is-active" : ""} aria-pressed={viewMode === "map"} onClick={() => setViewMode("map")}>
                <FiMap />
                <span>{t("mapView")}</span>
              </button>
            </div>
          </div>

          {!loading && !loadError && usingDemoWorkers && <Notice kind="info">{t("demoDirectoryNotice")}</Notice>}

          {viewMode === "map" && (
            <div className="directory-map">
              <iframe title={t("tumakuruMap")} src={mapUrl} loading="lazy" />
              <p>{t("mapLocationNote")}</p>
            </div>
          )}

          {loading ? (
            <WorkerCardSkeletons label={t("loading")} />
          ) : loadError ? (
            <div className="empty-state">
              <h2>{t("loadError")}</h2>
              <div className="button-row">
                <button type="button" className="button button-primary" onClick={load}>
                  <FiRefreshCw />
                  <span>{t("tryAgain")}</span>
                </button>
                <Link to="/register" className="button button-secondary">
                  <FiUserPlus />
                  <span>{t("navRegister")}</span>
                </Link>
              </div>
            </div>
          ) : filteredWorkers.length ? (
            <div className="worker-grid">
              {filteredWorkers.map((worker) => (
                <WorkerCard key={worker.id} worker={worker} rating={averageRating(reviews, worker.id)} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FiSearch className="empty-icon" />
              <h2>{workers.length ? t("noResultsTitle") : t("noWorkersTitle")}</h2>
              <p>{workers.length ? t("noResultsCopy") : t("noWorkersCopy")}</p>
              <div className="button-row">
                <button type="button" className="button button-secondary" onClick={clearFilters}>{t("clearFilters")}</button>
                <Link className="button button-quiet" to="/register">{t("navRegister")}</Link>
              </div>
            </div>
          )}
        </section>
      </div>

      {!isDesktop && (
        <Overlay
          id="filters-sheet"
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title={t("filtersTitle")}
          closeLabel={t("closeFilters")}
          returnFocusRef={filtersButtonRef}
          side="bottom"
          footer={(
            <>
              <button type="button" className="button button-primary" onClick={() => setSheetOpen(false)}>
                {t("showWorkers", { count: filteredWorkers.length })}
              </button>
              <button type="button" className="button button-quiet" onClick={clearFilters}>{t("clearFilters")}</button>
            </>
          )}
        >
          <div className="sheet-fields">{filterFields}</div>
        </Overlay>
      )}
    </div>
  );
}
