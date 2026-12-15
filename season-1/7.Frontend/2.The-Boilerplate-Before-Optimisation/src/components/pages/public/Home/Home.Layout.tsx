/**
 * Layer: pages > public/Home
 * Purpose: hero, top picks and the shared storefront shell
 * Used by: App
 * TODO: load featured products from a service instead of the mock array
 */

import { useState } from 'react'
import { Heading, Text } from '@/components/atoms'
import { Footer, Header, HeroBanner, ProductGrid } from '@/components/organisms'
import { MainLayout } from '@/components/templates'
import type { HomeProps } from './Home.Types'
import { loadHome } from './Home.Services'
import styles from './Home.Styles.module.css'

export function Home({ onNavigate }: HomeProps) {
  const [query, setQuery] = useState('')
  const { brand, tagline, legal, columns, cartCount, picks } = loadHome()

  return (
    <MainLayout
      header={
        <Header
          brand={brand}
          cartCount={cartCount}
          cartLabel="Cart"
          accountLabel="Account"
          searchValue={query}
          searchLabel="Search products"
          searchPlaceholder="Search headphones, shirts, lamps"
          searchSubmitLabel="Search"
          onSearch={setQuery}
          onOpenCart={() => onNavigate('/cart')}
          onOpenAccount={() => onNavigate('/signin')}
        />
      }
      footer={
        <Footer brand={brand} tagline={tagline} columns={columns} legal={legal} />
      }
    >
      <HeroBanner
        eyebrow="New season"
        title="Everyday things, well made"
        body="A small catalog that shows how the storefront layers fit together, from atoms up to pages."
        primaryLabel="Shop the catalog"
        secondaryLabel="See the cart"
        onPrimary={() => onNavigate('/catalog')}
        onSecondary={() => onNavigate('/cart')}
      />

      <section className={styles.section} aria-label="Top picks">
        <div className={styles.sectionHead}>
          <Heading level={2} size="md">
            Top picks
          </Heading>
          <Text size="sm" tone="muted">
            The first four products in the mock catalog.
          </Text>
        </div>

        <ProductGrid
          products={picks}
          label="Top picks"
          emptyLabel="No picks yet."
          ratingLabel="Rating"
          addLabel="Add to cart"
          soldOutLabel="Sold out"
          onOpen={() => onNavigate('/catalog')}
          onAdd={() => onNavigate('/cart')}
        />
      </section>
    </MainLayout>
  )
}
