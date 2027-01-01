/**
 * Layer: organisms > HeroBanner
 * Purpose: first screen promotion slider with photo slides
 * Used by: Home page
 * TODO: per slide countdown timer
 */

import { useEffect, useState } from "react";
import { Button, Heading, Text } from "@/components/atoms";
import { cx } from "@/utils/ClassNames";
import {
  MOBILE_IMAGE_MEDIA,
  TABLET_IMAGE_MEDIA,
  pickImageSources,
} from "@/utils/Image";
import type {
  HeroBannerProps,
  HeroIllustrationProps,
} from "./HeroBanner.Types";
import styles from "./HeroBanner.Styles.module.css";

const SLIDE_DURATION_MS = 6000;

const HERO_IMAGE: Record<HeroIllustrationProps["variant"], string> = {
  electronics: "/compressed-images/compressed/electronics.webp",
  fashion: "/compressed-images/compressed/fashion.webp",
  home: "/compressed-images/compressed/home.webp",
  beauty: "/compressed-images/compressed/beauty.webp",
};

function HeroIllustration({ variant, label, image }: HeroIllustrationProps) {
  const sources = pickImageSources(
    image?.src ?? HERO_IMAGE[variant],
    image?.variants,
  );

  return (
    <picture className={styles.backdropPicture}>
      {sources.mobile ? (
        <source media={MOBILE_IMAGE_MEDIA} srcSet={sources.mobile} />
      ) : null}
      {sources.tablet ? (
        <source media={TABLET_IMAGE_MEDIA} srcSet={sources.tablet} />
      ) : null}
      <img
        className={styles.backdrop}
        src={sources.src}
        alt={label}
        width={image?.width ?? 1536}
        height={image?.height ?? 1024}
        decoding="async"
        onError={(event) => {
          const element = event.currentTarget;
          if (element.dataset.fallback === "true") return;
          element.dataset.fallback = "true";
          element.parentElement
            ?.querySelectorAll("source")
            .forEach((source) => source.remove());
          element.src = "/compressed-images/compressed/default.webp";
        }}
      />
    </picture>
  );
}

export function HeroBanner({
  slides,
  label,
  previousLabel,
  nextLabel,
  dotsLabel,
  pauseLabel,
  playLabel,
  onNavigate,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const count = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(() => {
    if (count <= 1 || paused || hovered) return undefined;
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % count);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, count, hovered, paused]);

  if (!activeSlide) return null;

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + count) % count);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % count);
  }

  return (
    <section
      className={styles.root}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div key={activeSlide.id} className={styles.slide}>
        <HeroIllustration
          variant={activeSlide.art}
          label={activeSlide.artLabel}
          image={activeSlide.image}
        />
        <span className={styles.scrim} aria-hidden="true" />

        <div className={styles.copy}>
          <span className={styles.eyebrow}>{activeSlide.eyebrow}</span>
          <Heading level={1} size="xl" className={styles.title}>
            {activeSlide.title}
          </Heading>
          <Text size="md" className={styles.body}>
            {activeSlide.body}
          </Text>
          <div className={styles.actions}>
            <Button
              className={styles.primary}
              onClick={() => onNavigate(activeSlide.primaryHref)}
            >
              {activeSlide.primaryLabel}
            </Button>
            <Button
              variant="secondary"
              className={styles.secondary}
              onClick={() => onNavigate(activeSlide.secondaryHref)}
            >
              {activeSlide.secondaryLabel}
            </Button>
          </div>
        </div>

        <div className={styles.meta}>
          <span className={styles.visualBadge}>{activeSlide.badge}</span>
          <span className={styles.visualTag}>{activeSlide.artLabel}</span>
        </div>
      </div>

      <span
        key={`${activeSlide.id}-progress`}
        className={styles.progress}
        aria-hidden="true"
      >
        <span
          className={cx(
            styles.progressBar,
            (paused || hovered) && styles.progressPaused,
          )}
        />
      </span>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.arrow}
          aria-label={previousLabel}
          onClick={showPrevious}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d="M15 5l-7 7 7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={styles.dots} role="group" aria-label={dotsLabel}>
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={cx(
                styles.dot,
                index === activeIndex && styles.dotActive,
              )}
              aria-label={`${dotsLabel} ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>

        <button
          type="button"
          className={styles.arrow}
          aria-label={nextLabel}
          onClick={showNext}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              d="M9 5l7 7-7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <button
        type="button"
        className={styles.pause}
        aria-label={paused ? playLabel : pauseLabel}
        onClick={() => setPaused((current) => !current)}
      >
        {paused ? (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5l11 7-11 7z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        )}
      </button>
    </section>
  );
}
