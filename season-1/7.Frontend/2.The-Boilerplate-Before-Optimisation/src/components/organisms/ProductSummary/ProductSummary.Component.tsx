/**
 * Layer: organisms > ProductSummary
 * Purpose: buy box with brand, price, rating, colour, quantity and actions
 * Used by: Product details page
 * TODO: delivery estimate, size selector, wishlist
 */

import { Badge, Button, Divider, Heading, Text } from "@/components/atoms";
import {
  ButtonGroup,
  ColorSwatch,
  PriceTag,
  QuantityStepper,
  Rating,
} from "@/components/molecules";
import type { ProductSummaryProps } from "./ProductSummary.Types";
import styles from "./ProductSummary.Styles.module.css";

export function ProductSummary({
  product,
  ratingLabel,
  colorsLabel,
  colors,
  selectedColor,
  quantityLabel,
  decreaseLabel,
  increaseLabel,
  inStockLabel,
  soldOutLabel,
  addLabel,
  buyLabel,
  quantity,
  onChangeColor,
  onChangeQuantity,
  onAdd,
  onBuy,
}: ProductSummaryProps) {
  return (
    <section className={styles.root} aria-label={product.name}>
      <Text as="p" size="xs" tone="muted" weight="bold">
        {product.brand}
      </Text>
      <Heading level={2} size="lg">
        {product.name}
      </Heading>

      <Rating
        value={product.rating}
        count={product.reviewCount}
        label={ratingLabel}
      />
      <PriceTag
        amount={product.price}
        compareAt={product.compareAt}
        size="lg"
      />

      {product.inStock ? (
        <Badge tone="success">{inStockLabel}</Badge>
      ) : (
        <Badge tone="danger">{soldOutLabel}</Badge>
      )}

      <div className={styles.delivery}>
        <span className={styles.deliveryBadge}>10 min</span>
        <div className={styles.deliveryCopy}>
          <p className={styles.deliveryTitle}>Delivery in 10 minutes</p>
          <p className={styles.deliveryDetail}>
            From a Jaldi-The Late store near you
          </p>
        </div>
      </div>

      <Divider />

      <ColorSwatch
        colors={colors}
        selected={selectedColor}
        label={colorsLabel}
        onChange={onChangeColor}
      />

      <div className={styles.buyRow}>
        <QuantityStepper
          value={quantity}
          label={quantityLabel}
          decreaseLabel={decreaseLabel}
          increaseLabel={increaseLabel}
          onChange={onChangeQuantity}
        />
      </div>

      <ButtonGroup label={product.name}>
        <Button disabled={!product.inStock} onClick={onAdd}>
          {addLabel}
        </Button>
        <Button variant="secondary" disabled={!product.inStock} onClick={onBuy}>
          {buyLabel}
        </Button>
      </ButtonGroup>
    </section>
  );
}
