import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiMapPin, FiSearch, FiUserPlus } from "react-icons/fi";
import { useLanguage } from "../i18n/LanguageContext";
import { categories, categoryLabel, mainCategories, shortTermCategories } from "../data/categories";
import LocationSearch from "../components/LocationSearch";
import Reveal from "../components/Reveal";
import { buildDirectoryUrl } from "../lib/directoryParams";
import carpenter from "../assets/services/carpenter.jpg";
import electronics from "../assets/services/electronics.jpg";
import fullHomeCleaning from "../assets/services/fullhomecleaning.jpg";
import geyser from "../assets/services/geyser.jpg";
import pestControl from "../assets/services/cockroachcleaning.jpg";
import plumber from "../assets/services/plumber.jpg";
import beautyServiceImage from "../assets/services/beauty-service.jpg";
import carWashingImage from "../assets/services/car-washing.jpg";
import eventDecoratorImage from "../assets/services/event-decorator.jpg";
import homeBakerImage from "../assets/services/home-baker.jpg";
import homeCookImage from "../assets/services/home-cook.jpg";
import makeupArtistImage from "../assets/services/makeup-artist.jpg";
import mehendiArtistImage from "../assets/services/mehendi-artist.jpg";
import mobileRepairImage from "../assets/services/mobile-repair.jpg";
import petSitterImage from "../assets/services/pet-sitter.jpg";
import photographerImage from "../assets/services/photographer.jpg";
import rangoliArtistImage from "../assets/services/rangoli-artist.jpg";
import tailoringServiceImage from "../assets/services/tailoring-service.jpg";
import tuitionTeacherImage from "../assets/services/tuition-teacher.jpg";
import yogaInstructorImage from "../assets/services/yoga-instructor.jpg";

// Photos for the main services. A service without a usable photo shows its icon instead.
const mainPhotos = {
  electrician: electronics,
  plumber,
  "home-cleaning": fullHomeCleaning,
  carpenter,
  "appliance-repair": geyser,
  "pest-control": pestControl,
};

const shortTermPhotos = {
  "mehendi-artist": mehendiArtistImage,
  "home-baker": homeBakerImage,
  photographer: photographerImage,
  "makeup-artist": makeupArtistImage,
  "tailoring-service": tailoringServiceImage,
  "tuition-teacher": tuitionTeacherImage,
  "rangoli-artist": rangoliArtistImage,
  "pet-sitter": petSitterImage,
  "car-washing": carWashingImage,
  "home-cook": homeCookImage,
  "event-decorator": eventDecoratorImage,
  "beauty-service": beautyServiceImage,
  "mobile-repair": mobileRepairImage,
  "yoga-instructor": yogaInstructorImage,
};

const chipIds = ["electrician", "plumber", "ac-repair", "home-cleaning", "carpenter"];
const stepNumbers = [1, 2, 3, 4];

export default function Home() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [categoryId, setCategoryId] = useState("");
  const [place, setPlace] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);

  function handleSearch(event) {
    event.preventDefault();
    navigate(buildDirectoryUrl({ category: categoryId, locality: place.trim(), place: selectedPlace }));
  }

  return (
    <>
      <section className="hero" id="overview" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">{t("heroEyebrow")}</p>
            <h1 id="hero-title">{t("heroTitle")}</h1>
            <p className="hero-lead">{t("heroCopy")}</p>
            <form className="hero-search" onSubmit={handleSearch} role="search" aria-label={t("heroSearchLabel")}>
              <label className="hero-field">
                <span>{t("searchService")}</span>
                <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                  <option value="">{t("searchAnyService")}</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{categoryLabel(category, language)}</option>
                  ))}
                </select>
              </label>
              <div className="hero-field">
                <label htmlFor="home-place">{t("searchPlace")}</label>
                <div className="field-with-icon">
                  <FiMapPin />
                  <LocationSearch
                    id="home-place"
                    value={place}
                    onChange={(value, chosen) => { setPlace(value); setSelectedPlace(chosen); }}
                    ariaLabel={t("searchPlace")}
                    placeholder={t("placePlaceholder")}
                  />
                </div>
              </div>
              <button type="submit" className="button button-accent hero-submit">
                <FiSearch />
                <span>{t("findButton")}</span>
              </button>
            </form>
            <div className="chip-row" role="group" aria-label={t("quickCategories")}>
              {chipIds.map((id) => {
                const category = categories.find((item) => item.id === id);
                return (
                  <Link key={id} className="chip" to={`/workers?category=${id}`}>
                    <category.icon />
                    <span>{categoryLabel(category, language)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="hero-photo" aria-hidden="true">
            <img src={carpenter} alt="" width="540" height="360" decoding="async" />
          </div>
        </div>
      </section>

      <Reveal className="section" id="categories" aria-labelledby="categories-title">
        <div className="section-inner">
          <div className="section-head">
            <h2 id="categories-title">{t("categoriesTitle")}</h2>
            <p>{t("categoriesCopy")}</p>
          </div>
          <div className="service-grid">
            {mainCategories.map((category) => {
              const photo = mainPhotos[category.id];
              return (
                <Link className="service-card" to={`/workers?category=${category.id}`} key={category.id}>
                  <div className={`service-image${photo ? "" : " service-image-icon"}`}>
                    {photo
                      ? <img src={photo} alt="" width="600" height="400" loading="lazy" decoding="async" />
                      : <category.icon />}
                  </div>
                  <div className="service-copy">
                    <h3>{categoryLabel(category, language)}</h3>
                    <p>{language === "kn" ? category.descriptionKn : category.descriptionEn}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal className="section section-tint" id="short-term-services" aria-labelledby="short-term-title">
        <div className="section-inner">
          <div className="section-head section-head-row">
            <div>
              <h2 id="short-term-title">{t("shortTermTitle")}</h2>
              <p>{t("shortTermCopy")}</p>
            </div>
            <Link to="/workers" className="button button-secondary">
              <span>{t("browseAllWorkers")}</span>
              <FiArrowRight />
            </Link>
          </div>
          <div className="short-term-grid">
            {shortTermCategories.map((category) => (
              <Link className="short-term-card" to={`/workers?category=${category.id}`} key={category.id}>
                <img
                  className="short-term-image"
                  src={shortTermPhotos[category.id]}
                  alt=""
                  width="320"
                  height="200"
                  loading="lazy"
                  decoding="async"
                />
                <div className="short-term-copy">
                  <h3>{categoryLabel(category, language)}</h3>
                  <p>{language === "kn" ? category.descriptionKn : category.descriptionEn}</p>
                  <span className="short-term-link">{t("findAWorker")} <FiArrowRight /></span>
                </div>
              </Link>
            ))}
          </div>
          <p className="short-term-safety">{t("shortTermSafety")}</p>
          <details className="short-term-photo-credits">
            <summary>{t("photoCredits")}</summary>
            <p>
              <a href="https://commons.wikimedia.org/wiki/File:Birdal_mehndi_design.png" target="_blank" rel="noreferrer">{t("creditMehendi")} Subha899</a>{" "}
              (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>, {t("creditResized")}) ·{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Hand_sewing_machine_-_Macedonian_tailoring_craft.jpg" target="_blank" rel="noreferrer">{t("creditTailoring")} Orce Wiki</a>{" "}
              (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>, {t("creditResized")}) ·{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Rangoli_-_Floor_art_(24199037218).jpg" target="_blank" rel="noreferrer">{t("creditRangoli")} dksesh</a>{" "}
              (<a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noreferrer">CC BY-SA 2.0</a>, {t("creditResized")}).
            </p>
          </details>
        </div>
      </Reveal>

      <Reveal className="section" id="how-it-works" aria-labelledby="how-title">
        <div className="section-inner">
          <div className="section-head">
            <h2 id="how-title">{t("howTitle")}</h2>
          </div>
          <ol className="steps-grid">
            {stepNumbers.map((number) => (
              <li className="step-card" key={number}>
                <span className="step-number" aria-hidden="true">{number}</span>
                <h3>{t(`step${number}Title`)}</h3>
                <p>{t(`step${number}Detail`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal className="worker-band" aria-labelledby="worker-band-title">
        <div className="worker-band-inner">
          <div>
            <h2 id="worker-band-title">{t("workerBandTitle")}</h2>
            <p>{t("workerBandCopy")}</p>
          </div>
          <Link to="/register" className="button button-accent">
            <FiUserPlus />
            <span>{t("navRegister")}</span>
          </Link>
        </div>
      </Reveal>
    </>
  );
}
