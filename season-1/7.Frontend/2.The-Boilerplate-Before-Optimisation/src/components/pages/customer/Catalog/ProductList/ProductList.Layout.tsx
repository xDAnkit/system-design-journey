/**
 * Layer: pages > customer/Catalog/ProductList
 * Purpose: filter, sort and page through the catalog
 * Used by: App
 * TODO: move filtering to a query service once the API exists
 */

import { useMemo, useState } from 'react'
import { Heading, Text } from '@/components/atoms'
import { Pagination } from '@/components/molecules'
import { FilterPanel, Footer, Header, ProductGrid, SortBar } from '@/components/organisms'
import { MainLayout } from '@/components/templates'
import type { PriceBand, ProductListProps, SortKey } from './ProductList.Types'
import { loadCatalog } from './ProductList.Services'
import styles from './ProductList.Styles.module.css'

const PAGE_SIZE = 4

const PRICE_BANDS: PriceBand[] = [
  { value: 'any', label: 'Any price', min: 0, max: Number.POSITIVE_INFINITY },
  { value: 'under1000', label: 'Under 1,000', min: 0, max: 1000 },
  { value: 'mid', label: '1,000 to 5,000', min: 1000, max: 5000 },
  { value: 'above5000', label: 'Above 5,000', min: 5000, max: Number.POSITIVE_INFINITY },
]

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price low to high' },
  { value: 'price-desc', label: 'Price high to low' },
  { value: 'rating', label: 'Top rated' },
]

export function ProductList({ onNavigate }: ProductListProps) {
  const [query, setQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [bandValue, setBandValue] = useState('any')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>('featured')
  const [page, setPage] = useState(1)
  const {
    brand,
    tagline,
    legal,
    columns,
    cartCount,
    products: catalog,
    categories: categoryOptions,
  } = loadCatalog()

  const visible = useMemo(() => {
    const band = PRICE_BANDS.find((item) => item.value === bandValue) ?? PRICE_BANDS[0]
    const needle = query.trim().toLowerCase()

    const matches = catalog.filter((product) => {
      if (needle && !`${product.name} ${product.brand}`.toLowerCase().includes(needle)) return false
      if (selectedCategories.length > 0 && !selectedCategories.includes(product.category)) {
        return false
      }
      if (product.price < band.min || product.price >= band.max) return false
      if (inStockOnly && !product.inStock) return false
      return true
    })

    const sorted = [...matches]
    if (sort === 'price-asc') sorted.sort((left, right) => left.price - right.price)
    if (sort === 'price-desc') sorted.sort((left, right) => right.price - left.price)
    if (sort === 'rating') sorted.sort((left, right) => right.rating - left.rating)
    return sorted
  }, [bandValue, catalog, inStockOnly, query, selectedCategories, sort])

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function toggleCategory(value: string) {
    setSelectedCategories((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    )
    setPage(1)
  }

  function clearFilters() {
    setSelectedCategories([])
    setBandValue('any')
    setInStockOnly(false)
    setPage(1)
  }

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
          onSearch={(value) => {
            setQuery(value)
            setPage(1)
          }}
          onOpenCart={() => onNavigate('/cart')}
          onOpenAccount={() => onNavigate('/signin')}
        />
      }
      footer={
        <Footer brand={brand} tagline={tagline} columns={columns} legal={legal} />
      }
    >
      <div className={styles.root}>
        <div className={styles.intro}>
          <Heading level={1} size="lg">
            Catalog
          </Heading>
          <Text size="sm" tone="muted">
            Filter by category, price and stock. Everything reads from the mock catalog.
          </Text>
        </div>

        <div className={styles.layout}>
          <div className={styles.filters}>
            <FilterPanel
              label="Filters"
              categoriesLabel="Category"
              categories={categoryOptions}
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              priceLabel="Price"
              priceOptions={PRICE_BANDS.map((item) => ({ value: item.value, label: item.label }))}
              selectedPrice={bandValue}
              onSelectPrice={(value) => {
                setBandValue(value)
                setPage(1)
              }}
              stockLabel="In stock only"
              inStockOnly={inStockOnly}
              onToggleStock={(checked) => {
                setInStockOnly(checked)
                setPage(1)
              }}
              clearLabel="Clear filters"
              onClear={clearFilters}
            />
          </div>

          <div className={styles.results}>
            <SortBar
              label="Results"
              countText={`${visible.length} products`}
              sortLabel="Sort by"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(value) => {
                setSort(value as SortKey)
                setPage(1)
              }}
            />

            <ProductGrid
              products={pageRows}
              label="Products"
              emptyLabel="No products match those filters."
              ratingLabel="Rating"
              addLabel="Add to cart"
              soldOutLabel="Sold out"
              onOpen={() => onNavigate('/cart')}
              onAdd={() => onNavigate('/cart')}
            />

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              label="Catalog pages"
              previousLabel="Previous page"
              nextLabel="Next page"
              onChange={setPage}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
