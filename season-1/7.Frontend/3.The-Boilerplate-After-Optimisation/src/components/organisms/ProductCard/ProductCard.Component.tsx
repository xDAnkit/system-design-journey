/**
 * Layer: organisms > ProductCard
 * Purpose: one product in a grid, with standard, compact, horizontal and overlay layouts
 * Used by: ProductGrid, Home page, Catalog page
 * TODO: quick view button, wishlist heart, hover second image
 */

import { Badge, Button, Image, Text } from "@/components/atoms";
import { PriceTag, QuantityStepper, Rating } from "@/components/molecules";
import { cx } from "@/utils/ClassNames";
import type { ProductCardProps } from "./ProductCard.Types";
import styles from "./ProductCard.Styles.module.css";

const tagTone = {
  new: "brand",
  bestseller: "success",
  limited: "warning",
} as const;

export function ProductCard({
  product,
  ratingLabel,
  addLabel,
  soldOutLabel,
  viewLabel = "View details",
  variant = "standard",
  rank,
  quantity,
  maxQuantity,
  decreaseLabel,
  increaseLabel,
  onOpen,
  onAdd,
  onQuantityChange,
}: ProductCardProps) {
  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : 0;
  const available = product.inStock;
  const inCart = available && quantity > 0;
  const tagBadge = product.tag ? (
    <span className={styles.tag}>
      <Badge tone={tagTone[product.tag]}>{product.tag}</Badge>
    </span>
  ) : null;

  if (variant === "horizontal") {
    return (
      <article
        className={cx(
          styles.root,
          styles.horizontal,
          rank !== undefined && rank <= 3 && styles.horizontalTop,
          !available && styles.soldOut,
        )}
      >
        <button
          type="button"
          className={cx(styles.media, styles.horizontalMedia)}
          aria-label={product.name}
          onClick={() => onOpen(product.id)}
        >
          <Image
            src={product.image}
            variants={product.imageVariants}
            alt={product.name}
            ratio="square"
            rounded
          />
          {rank ? (
            <span className={cx(styles.rank, rank <= 3 && styles.rankTop)}>
              #{rank}
            </span>
          ) : null}
          {rank ? null : tagBadge}
          {!available ? (
            <span className={styles.soldOutBadge}>{soldOutLabel}</span>
          ) : null}
        </button>

        <div className={cx(styles.body, styles.horizontalBody)}>
          <div className={styles.heading}>
            <span className={styles.brand}>{product.brand}</span>
            <Text
              as="p"
              size="md"
              weight="medium"
              className={cx(styles.title, styles.horizontalTitle)}
            >
              {product.name}
            </Text>
          </div>

          <Rating
            value={product.rating}
            count={product.reviewCount}
            label={ratingLabel}
          />
          <span className={styles.delivery}>10 min delivery</span>

          <div className={styles.horizontalFooter}>
            <PriceTag
              amount={product.price}
              compareAt={product.compareAt}
              size="md"
              className={styles.horizontalPrice}
            />
            {inCart ? (
              <QuantityStepper
                value={quantity}
                min={0}
                max={maxQuantity}
                label={`${product.name} quantity`}
                decreaseLabel={decreaseLabel}
                increaseLabel={increaseLabel}
                onChange={(next) => onQuantityChange(product.id, next)}
                className={cx(styles.stepper, styles.horizontalStepper)}
              />
            ) : (
              <Button
                size="sm"
                variant="primary"
                disabled={!available}
                className={styles.horizontalAdd}
                onClick={() => onAdd(product.id)}
              >
                {available ? (
                  <>
                    <span className={styles.actionPlus} aria-hidden="true">
                      +
                    </span>
                    {addLabel}
                  </>
                ) : (
                  soldOutLabel
                )}
              </Button>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article
        className={cx(
          styles.root,
          styles.compact,
          !available && styles.soldOut,
        )}
      >
        <button
          type="button"
          className={cx(styles.media, styles.compactMedia)}
          aria-label={product.name}
          onClick={() => onOpen(product.id)}
        >
          <Image
            src={product.image}
            variants={product.imageVariants}
            alt={product.name}
            ratio="square"
            rounded
          />
          {tagBadge}
          {!available ? (
            <span className={styles.soldOutBadge}>{soldOutLabel}</span>
          ) : null}
        </button>

        <div className={cx(styles.body, styles.compactBody)}>
          <div className={styles.heading}>
            <span className={styles.brand}>{product.brand}</span>
            <Text
              as="p"
              size="sm"
              weight="medium"
              className={cx(styles.title, styles.compactTitle)}
            >
              {product.name}
            </Text>
          </div>

          <Rating
            value={product.rating}
            count={product.reviewCount}
            label={ratingLabel}
          />
          <span className={styles.delivery}>10 min</span>

          <div className={styles.compactFooter}>
            <PriceTag
              amount={product.price}
              compareAt={product.compareAt}
              size="sm"
              className={styles.compactPrice}
            />
            {inCart ? (
              <QuantityStepper
                value={quantity}
                min={0}
                max={maxQuantity}
                label={`${product.name} quantity`}
                decreaseLabel={decreaseLabel}
                increaseLabel={increaseLabel}
                onChange={(next) => onQuantityChange(product.id, next)}
                className={cx(styles.stepper, styles.compactStepper)}
              />
            ) : available ? (
              <Button
                size="sm"
                variant="primary"
                ariaLabel={addLabel}
                className={styles.compactAdd}
                onClick={() => onAdd(product.id)}
              >
                <span className={styles.actionPlus} aria-hidden="true">
                  +
                </span>
              </Button>
            ) : (
              <span className={styles.compactSoldOut}>{soldOutLabel}</span>
            )}
          </div>
        </div>
      </article>
    );
  }

  if (variant === "overlay") {
    return (
      <article
        className={cx(
          styles.root,
          styles.overlay,
          !available && styles.soldOut,
        )}
      >
        <button
          type="button"
          className={styles.overlayMedia}
          aria-label={product.name}
          onClick={() => onOpen(product.id)}
        >
          <Image
            src={product.image}
            variants={product.imageVariants}
            alt={product.name}
            ratio="square"
          />
          <span className={styles.overlayScrim} aria-hidden="true" />
          {product.tag ? (
            <span className={styles.overlayTag}>
              <Badge tone={tagTone[product.tag]}>{product.tag}</Badge>
            </span>
          ) : null}
          {!available ? (
            <span className={styles.soldOutBadge}>{soldOutLabel}</span>
          ) : null}
          <span className={styles.overlayCopy}>
            <span className={styles.overlayBrand}>{product.brand}</span>
            <Text
              as="span"
              size="md"
              weight="bold"
              className={styles.overlayTitle}
            >
              {product.name}
            </Text>
            <span className={styles.overlayDelivery}>10 min delivery</span>
          </span>
        </button>

        <div className={styles.overlayFooter}>
          <PriceTag
            amount={product.price}
            compareAt={product.compareAt}
            size="md"
            className={styles.overlayPrice}
          />
          <Button
            size="sm"
            variant="secondary"
            className={styles.overlayView}
            onClick={() => onOpen(product.id)}
          >
            {viewLabel}
            <span aria-hidden="true">→</span>
          </Button>
        </div>
      </article>
    );
  }

  return (
    <article className={cx(styles.root, !available && styles.soldOut)}>
      <button
        type="button"
        className={styles.media}
        aria-label={product.name}
        onClick={() => onOpen(product.id)}
      >
        <Image
          src={product.image}
          variants={product.imageVariants}
          alt={product.name}
          ratio="square"
          rounded
        />
        {tagBadge}
        {discount > 0 && available ? (
          <span className={styles.discount}>{discount}% off</span>
        ) : null}
        {!available ? (
          <span className={styles.soldOutBadge}>{soldOutLabel}</span>
        ) : null}
      </button>

      <div className={styles.body}>
        <div className={styles.heading}>
          <span className={styles.brand}>{product.brand}</span>
          <Text as="p" size="md" weight="medium" className={styles.title}>
            {product.name}
          </Text>
        </div>

        <Rating
          value={product.rating}
          count={product.reviewCount}
          label={ratingLabel}
        />
        <span className={styles.delivery}>10 min delivery</span>
        <PriceTag
          amount={product.price}
          compareAt={product.compareAt}
          size="md"
          className={styles.price}
        />

        {inCart ? (
          <QuantityStepper
            value={quantity}
            min={0}
            max={maxQuantity}
            label={`${product.name} quantity`}
            decreaseLabel={decreaseLabel}
            increaseLabel={increaseLabel}
            onChange={(next) => onQuantityChange(product.id, next)}
            className={styles.stepper}
          />
        ) : (
          <Button
            size="sm"
            variant="primary"
            disabled={!available}
            fullWidth
            className={styles.action}
            onClick={() => onAdd(product.id)}
          >
            {available ? (
              <>
                <span className={styles.actionPlus} aria-hidden="true">
                  +
                </span>
                {addLabel}
              </>
            ) : (
              soldOutLabel
            )}
          </Button>
        )}
      </div>
    </article>
  );
}
