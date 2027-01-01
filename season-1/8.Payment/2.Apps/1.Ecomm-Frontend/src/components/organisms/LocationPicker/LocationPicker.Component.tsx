/**
 * Layer: organisms > LocationPicker
 * Purpose: modal that lets the shopper pick a delivery area
 * Used by: Header
 * TODO: replace mock detection with the browser geolocation API
 */

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Heading, Text } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import type { LocationPickerProps } from "./LocationPicker.Types";
import styles from "./LocationPicker.Styles.module.css";

const ALL_CITIES = "All";

export function LocationPicker(props: LocationPickerProps) {
  if (!props.open) return null;
  return <LocationPickerDialog {...props} />;
}

function LocationPickerDialog({
  selectedId,
  locations,
  onSelect,
  onDetect,
  onClose,
}: LocationPickerProps) {
  const [query, setQuery] = useState("");
  const [cityFilter, setCityFilter] = useState(ALL_CITIES);
  const [detecting, setDetecting] = useState(false);
  const [autoFocusSearch] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const cities = [
    ALL_CITIES,
    ...Array.from(new Set(locations.map((location) => location.city))),
  ];
  const needle = query.trim().toLowerCase();
  const selectedLocation = locations.find(
    (location) => location.id === selectedId,
  );

  const visibleLocations = locations.filter((location) => {
    const inCity = cityFilter === ALL_CITIES || location.city === cityFilter;
    if (!inCity) return false;
    if (!needle) return true;
    const haystack =
      `${location.area} ${location.city} ${location.state} ${location.pincode}`.toLowerCase();
    return haystack.includes(needle);
  });

  async function handleDetect() {
    if (detecting) return;
    setDetecting(true);
    const detected = await onDetect();
    setDetecting(false);
    if (detected) onClose();
  }

  function handlePick(locationId: string) {
    const match = locations.find((location) => location.id === locationId);
    if (!match) return;
    onSelect(match);
    onClose();
  }

  return createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <section
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-label="Choose your delivery location"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.head}>
          <div className={styles.headCopy}>
            <Text as="p" size="xs" weight="bold" className={styles.eyebrow}>
              Delivery location
            </Text>
            <Heading level={2} size="md">
              Where should we deliver?
            </Heading>
            <Text size="sm" tone="muted" className={styles.subtitle}>
              Pick an area near you. We deliver in 10 minutes from the closest
              dark store.
            </Text>
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Close location picker"
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <button
          type="button"
          className={styles.detect}
          disabled={detecting}
          onClick={handleDetect}
        >
          <span className={styles.detectIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3.5" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </span>
          <span className={styles.detectText}>
            <span className={styles.detectTitle}>
              {detecting
                ? "Detecting your location..."
                : "Use my current location"}
            </span>
            <span className={styles.detectMeta}>
              {detecting
                ? "Finding the nearest Jaldi store"
                : "Use GPS for a faster, more accurate delivery estimate"}
            </span>
          </span>
          <span className={styles.detectArrow} aria-hidden="true">
            {detecting ? "…" : "→"}
          </span>
        </button>

        <div className={styles.search}>
          <span className={styles.searchIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </span>
          <input
            type="text"
            value={query}
            placeholder="Search area, city or pincode"
            aria-label="Search delivery location"
            autoFocus={autoFocusSearch}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <button
              type="button"
              className={styles.clear}
              aria-label="Clear location search"
              onClick={() => setQuery("")}
            >
              ✕
            </button>
          ) : null}
        </div>

        <div
          className={styles.cities}
          role="group"
          aria-label="Filter locations by city"
        >
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              className={cx(
                styles.cityChip,
                cityFilter === city && styles.cityChipActive,
              )}
              onClick={() => setCityFilter(city)}
            >
              {city}
            </button>
          ))}
        </div>

        <div className={styles.resultHead}>
          <span>
            {visibleLocations.length}{" "}
            {visibleLocations.length === 1 ? "area" : "areas"} available
          </span>
          {selectedLocation ? (
            <span className={styles.current}>
              Current: {selectedLocation.area}, {selectedLocation.city}
            </span>
          ) : null}
        </div>

        {visibleLocations.length > 0 ? (
          <ul className={styles.list}>
            {visibleLocations.map((location) => {
              const selected = location.id === selectedId;
              return (
                <li key={location.id}>
                  <button
                    type="button"
                    className={cx(styles.item, selected && styles.itemActive)}
                    aria-pressed={selected}
                    onClick={() => handlePick(location.id)}
                  >
                    <span className={styles.itemMark} aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <span className={styles.itemBody}>
                      <span className={styles.itemTop}>
                        <span className={styles.itemArea}>{location.area}</span>
                        <span className={styles.itemTime}>
                          {location.deliveryMinutes} min
                        </span>
                      </span>
                      <span className={styles.itemMeta}>
                        {location.city}, {location.state} · {location.pincode}
                      </span>
                      <span className={styles.itemStore}>{location.store}</span>
                    </span>
                    {selected ? (
                      <span className={styles.itemCheck} aria-label="Selected">
                        ✓
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>
              No stores match "{query.trim() || cityFilter}"
            </p>
            <p className={styles.emptyBody}>
              Try a nearby area, another city or a 6 digit pincode.
            </p>
            <button
              type="button"
              className={styles.emptyAction}
              onClick={() => {
                setQuery("");
                setCityFilter(ALL_CITIES);
              }}
            >
              Show all locations
            </button>
          </div>
        )}
      </section>
    </div>,
    document.body,
  );
}
