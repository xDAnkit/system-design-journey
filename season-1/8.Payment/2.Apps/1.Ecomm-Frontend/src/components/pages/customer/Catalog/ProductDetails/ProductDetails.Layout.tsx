/**
 * Layer: pages > customer/Catalog/ProductDetails
 * Purpose: gallery, buy box and related products for one product
 * Used by: App
 */

import { useEffect, useState } from "react";
import { Heading, Text } from "@/components/atoms";
import { Breadcrumb } from "@/components/molecules";
import {
  Footer,
  Header,
  ProductGallery,
  ProductGrid,
  ProductSummary,
} from "@/components/organisms";
import type { GalleryImage } from "@/components/organisms";
import { EmptyState, MainLayout } from "@/components/templates";
import { useAuth, useCart, useToast } from "@/context";
import { accountLabel, roleHomePath } from "@/utils";
import type { ProductDetailsProps } from "./ProductDetails.Types";
import { loadProductDetails } from "./ProductDetails.Services";
import styles from "./ProductDetails.Styles.module.css";

export function ProductDetails({ onNavigate, params }: ProductDetailsProps) {
  const { user, signOut } = useAuth();
  const { lines, itemCount, addLine, changeQuantity, removeLine } = useCart();
  const { show } = useToast();
  const [query, setQuery] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("mist");
  const [activeImageId, setActiveImageId] = useState("full");
  const { brand, tagline, legal, columns, product, related, colors } =
    loadProductDetails(params?.productId);
  const quantities = Object.fromEntries(
    lines.map((line) => [
      line.product.id,
      { quantity: line.quantity, maxQuantity: line.maxQuantity },
    ]),
  );

  useEffect(() => {
    setQuantity(1);
    setSelectedColor("mist");
    setActiveImageId("full");
  }, [product?.id]);

  function handleSearchSubmit(value: string) {
    const needle = value.trim();
    onNavigate(
      needle ? `/catalog?q=${encodeURIComponent(needle)}` : "/catalog",
    );
  }

  function handleSignOut() {
    signOut();
    show("Signed out.", "info");
    onNavigate("/");
  }

  function handleAdd() {
    if (!product) return;
    addLine(product, quantity);
    show(`${product.name} added to cart.`, "success");
  }

  function handleBuy() {
    if (!product) return;
    addLine(product, quantity);
    onNavigate("/checkout");
  }

  function handleAddRelated(productId: string) {
    const hit = related.find((item) => item.id === productId);
    if (!hit) return;
    addLine(hit);
    show(`${hit.name} added to cart.`, "success");
  }

  function handleQuantityChange(productId: string, nextQuantity: number) {
    const line = lines.find((item) => item.product.id === productId);
    if (!line) return;
    if (nextQuantity <= 0) {
      removeLine(line.id);
      show(`${line.product.name} removed from cart.`, "info");
      return;
    }
    changeQuantity(line.id, nextQuantity);
  }

  const header = (
    <Header
      brand={brand}
      cartCount={itemCount}
      cartLabel="Cart"
      accountLabel={accountLabel(user?.name)}
      accountUser={user}
      signOutLabel="Sign out"
      searchValue={query}
      searchLabel="Search products"
      searchPlaceholder="Search for anything you need"
      searchSubmitLabel="Search"
      onSearch={setQuery}
      onSearchSubmit={handleSearchSubmit}
      onOpenCart={() => onNavigate("/cart")}
      onOpenAccount={() =>
        onNavigate(user ? roleHomePath(user.role) : "/pay/login")
      }
      onSignOut={handleSignOut}
    />
  );

  const footer = (
    <Footer brand={brand} tagline={tagline} columns={columns} legal={legal} />
  );

  if (!product) {
    return (
      <MainLayout header={header} footer={footer}>
        <div className={styles.root}>
          <EmptyState
            title="Product not found"
            body="This product may have moved or is no longer listed."
            actionLabel="Back to catalog"
            onAction={() => onNavigate("/catalog")}
          />
        </div>
      </MainLayout>
    );
  }

  const images: GalleryImage[] = [
    {
      id: "full",
      src: product.image,
      variants: product.imageVariants,
      alt: product.name,
      focus: "full",
    },
    {
      id: "detail",
      src: product.image,
      variants: product.imageVariants,
      alt: `${product.name} detail view`,
      focus: "detail",
    },
    {
      id: "close",
      src: product.image,
      variants: product.imageVariants,
      alt: `${product.name} close-up`,
      focus: "close",
    },
  ];
  const activeImageIndex = Math.max(
    images.findIndex((image) => image.id === activeImageId),
    0,
  );

  function handleStepImage(direction: number) {
    const nextIndex =
      (activeImageIndex + direction + images.length) % images.length;
    setActiveImageId(images[nextIndex].id);
  }

  return (
    <MainLayout header={header} footer={footer}>
      <div className={styles.root}>
        <Breadcrumb
          label="Breadcrumb"
          items={[
            { label: "Home", href: "/" },
            { label: "Catalog", href: "/catalog" },
            { label: product.name },
          ]}
        />

        <div className={styles.layout}>
          <ProductGallery
            images={images}
            activeId={images[activeImageIndex].id}
            label={product.name}
            thumbnailsLabel="Product images"
            onSelect={setActiveImageId}
            onPrevious={() => handleStepImage(-1)}
            onNext={() => handleStepImage(1)}
          />

          <div className={styles.buy}>
            <ProductSummary
              product={product}
              ratingLabel="Rating"
              colorsLabel="Colour"
              colors={colors}
              selectedColor={selectedColor}
              quantityLabel="Quantity"
              decreaseLabel="Decrease quantity"
              increaseLabel="Increase quantity"
              inStockLabel="In stock"
              soldOutLabel="Sold out"
              addLabel="Add to cart"
              buyLabel="Buy now"
              quantity={quantity}
              onChangeColor={setSelectedColor}
              onChangeQuantity={setQuantity}
              onAdd={handleAdd}
              onBuy={handleBuy}
            />

            <section
              className={styles.assurance}
              aria-label="Delivery and returns"
            >
              <Heading level={2} size="sm">
                Delivery in 10 minutes
              </Heading>
              <Text size="sm" tone="muted">
                Delivered from a Jaldi-The Late store near you. Free delivery on
                orders over Rs 199. Easy 7 day returns on unused items.
              </Text>
              <Text size="sm" tone="muted">
                {product.reviewCount} customer reviews in {product.category}.
              </Text>
            </section>
          </div>
        </div>

        {related.length > 0 ? (
          <section className={styles.related} aria-label="You may also like">
            <div className={styles.sectionHead}>
              <Heading level={2} size="md">
                You may also like
              </Heading>
              <Text size="sm" tone="muted">
                More picks from the same category.
              </Text>
            </div>

            <ProductGrid
              products={related}
              label="Related products"
              emptyLabel="No related products."
              ratingLabel="Rating"
              addLabel="Add to cart"
              soldOutLabel="Sold out"
              quantities={quantities}
              decreaseLabel="Decrease quantity"
              increaseLabel="Increase quantity"
              onOpen={(id) => onNavigate(`/product/${id}`)}
              onAdd={handleAddRelated}
              onQuantityChange={handleQuantityChange}
            />
          </section>
        ) : null}
      </div>
    </MainLayout>
  );
}
