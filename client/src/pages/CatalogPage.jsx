// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Axios, Bootstrap.

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard.jsx";
import { api } from "../services/api.js";

const fallbackProducts = [
  {
    _id: "demo-1",
    slug: "demo-air-max",
    brand: "Nike",
    name: "Demo Air Max",
    description: "Fallback product shown when API is offline.",
    image: "/assets/shoes/air-max.svg",
    price: 149,
    stock: 10,
    category: "Sneakers",
    sizes: [40, 41, 42],
  },
];

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating-desc", label: "Top rated" },
  { value: "name-asc", label: "Name A-Z" },
];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 6 });
  const [status, setStatus] = useState("loading");

  const filters = useMemo(
    () => ({
      q: searchParams.get("q") || "",
      category: searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      sort: searchParams.get("sort") || "newest",
      page: Number(searchParams.get("page") || 1),
    }),
    [searchParams]
  );

  useEffect(() => {
    const params = {
      limit: 6,
      page: filters.page,
      sort: filters.sort,
    };

    ["q", "category", "minPrice", "maxPrice"].forEach((key) => {
      if (filters[key]) params[key] = filters[key];
    });

    setStatus("loading");
    api
      .get("/products", { params })
      .then(({ data }) => {
        setProducts(data.products);
        setCategories(data.categories || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: data.products.length, limit: 6 });
        setStatus("ready");
      })
      .catch(() => {
        setProducts(fallbackProducts);
        setCategories(["Sneakers"]);
        setPagination({ page: 1, pages: 1, total: fallbackProducts.length, limit: 6 });
        setStatus("offline");
      });
  }, [filters]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    next.set("page", "1");
    setSearchParams(next);
  };

  const changePage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({ sort: filters.sort, page: "1" });

  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1>Product catalog</h1>
          <p className="section-copy">
            Filter by keyword, category and price, then sort the result set.
          </p>
        </div>
        {status === "offline" && (
          <span className="badge text-bg-warning">API offline fallback</span>
        )}
      </div>

      <div className="catalog-layout">
        <aside className="catalog-filters">
          <h2>Filters</h2>
          <label className="form-label" htmlFor="catalog-search">
            Search
          </label>
          <input
            id="catalog-search"
            className="form-control"
            value={filters.q}
            onChange={(event) => updateFilter("q", event.target.value)}
            placeholder="Search sneakers"
          />

          <label className="form-label" htmlFor="catalog-category">
            Category
          </label>
          <select
            id="catalog-category"
            className="form-select"
            value={filters.category}
            onChange={(event) => updateFilter("category", event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option value={category} key={category}>
                {category}
              </option>
            ))}
          </select>

          <div className="price-filter-grid">
            <div>
              <label className="form-label" htmlFor="min-price">
                Min price
              </label>
              <input
                id="min-price"
                className="form-control"
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(event) => updateFilter("minPrice", event.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="max-price">
                Max price
              </label>
              <input
                id="max-price"
                className="form-control"
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(event) => updateFilter("maxPrice", event.target.value)}
              />
            </div>
          </div>

          <button className="btn btn-outline-dark" type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </aside>

        <div className="catalog-results">
          <div className="catalog-toolbar">
            <span>{pagination.total} products</span>
            <select
              className="form-select"
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              aria-label="Sort products"
            >
              {sortOptions.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {products.length === 0 && status !== "loading" ? (
            <div className="empty-state">
              <h2>No products found</h2>
              <p className="text-muted">Adjust filters to broaden the catalog result.</p>
              <button className="btn btn-dark" type="button" onClick={clearFilters}>
                Reset catalog
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard product={product} key={product._id} />
              ))}
            </div>
          )}

          <div className="pagination-row" aria-label="Catalog pagination">
            <button
              className="btn btn-outline-dark"
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => changePage(pagination.page - 1)}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              className="btn btn-outline-dark"
              type="button"
              disabled={pagination.page >= pagination.pages}
              onClick={() => changePage(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
