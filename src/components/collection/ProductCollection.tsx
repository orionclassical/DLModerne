"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { products, productColors, productMaterials, type Product } from "@/lib/products";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

export function ProductCollection() {
  const { t } = useLanguage();
  const materialLabel = (value: string) =>
    t.collection.materials[value as keyof typeof t.collection.materials] ?? value;
  const colorLabel = (value: string) =>
    t.collection.colors[value as keyof typeof t.collection.colors] ?? value;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const uniqueProducts = useMemo(() => {
    const unique = new Map<string, Product>();

    products.forEach((product) => {
      if (!unique.has(product.code)) {
        unique.set(product.code, product);
      }
    });

    return Array.from(unique.values());
  }, []);

  const sizeOptions = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.size)))],
    [],
  );

  const variantCounts = useMemo(() => {
    const counts = new Map<string, number>();

    products.forEach((product) => {
      counts.set(product.code, (counts.get(product.code) ?? 0) + 1);
    });

    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return uniqueProducts.filter((product) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [product.name, product.code, product.material, product.color, product.size]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesMaterial =
        selectedMaterial === "All" || product.material === selectedMaterial;
      const matchesColor = selectedColor === "All" || product.color === selectedColor;
      const matchesSize = selectedSize === "All" || product.size === selectedSize;

      return matchesSearch && matchesMaterial && matchesColor && matchesSize;
    });
  }, [searchTerm, selectedColor, selectedMaterial, selectedSize, uniqueProducts]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedMaterial("All");
    setSelectedColor("All");
    setSelectedSize("All");
    setIsFilterOpen(false);
  };

  const hasActiveFilters =
    searchTerm || selectedMaterial !== "All" || selectedColor !== "All" || selectedSize !== "All";

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-button text-xs tracking-[0.3em] text-title/70 uppercase mb-2">
            {t.collection.label}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-title font-bold leading-none">
            {t.collection.heading}
          </h1>
        </div>

        <p className="font-button text-[10px] tracking-[0.2em] text-title/70 uppercase">
          {filteredProducts.length} {t.collection.itemCount}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-22">
          <div className="rounded-[1.75rem] border border-title/10 bg-light p-4 shadow-[0_20px_45px_rgba(18,38,28,0.06)] sm:p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 lg:block">
              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-title/15 bg-brown/60 px-3 py-3">
                <Search className="h-4 w-4 text-title/60" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={t.collection.searchPlaceholder}
                  className="w-full bg-transparent border-none outline-none font-body text-sm text-paragraph placeholder:text-paragraph/50"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsFilterOpen((isOpen) => !isOpen)}
                  aria-expanded={isFilterOpen}
                  aria-label={t.collection.filters}
                  className="inline-flex items-center gap-2 rounded-2xl border border-title/15 bg-brown/60 px-3 py-3 font-button text-[10px] tracking-[0.15em] uppercase text-title lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </button>

                <div className="mt-5 hidden rounded-2xl border border-title/10 bg-brown/30 p-3 sm:p-4 lg:block">
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="h-4 w-4 text-title" />
                      <p className="font-button text-xs tracking-[0.2em] uppercase text-title">
                        {t.collection.filters}
                      </p>
                    </div>

                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="inline-flex items-center gap-2 rounded-full border border-title/20 px-2.5 py-1 font-button text-[9px] tracking-[0.15em] uppercase text-title transition-colors hover:bg-light"
                      >
                        <X className="h-3 w-3" />
                        {t.collection.clear}
                      </button>
                    )}
                  </div>

                  <div className="space-y-5">
                    <FilterSelect
                      label={t.collection.material}
                      value={selectedMaterial}
                      options={["All", ...productMaterials]}
                      allLabel={t.collection.all}
                      optionLabel={materialLabel}
                      onChange={setSelectedMaterial}
                    />
                    <FilterSelect
                      label={t.collection.color}
                      value={selectedColor}
                      options={["All", ...productColors]}
                      allLabel={t.collection.all}
                      optionLabel={colorLabel}
                      onChange={setSelectedColor}
                    />
                    <FilterSelect
                      label={t.collection.size}
                      value={selectedSize}
                      options={sizeOptions}
                      allLabel={t.collection.all}
                      onChange={setSelectedSize}
                    />
                  </div>
                </div>

                <div
                  className={`fixed inset-0 z-60 transition-opacity duration-300 lg:hidden ${
                    isFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                  }`}
                  aria-hidden={!isFilterOpen}
                >
                    <div
                      className="absolute inset-0 bg-title/10"
                      onClick={() => setIsFilterOpen(false)}
                      aria-hidden="true"
                    />
                    <div
                      className={`absolute inset-x-0 bottom-0 top-12 flex min-h-0 flex-col overflow-hidden rounded-t-[1.75rem] bg-light shadow-[0_-20px_45px_rgba(18,38,28,0.12)] transition-transform duration-300 ease-out ${
                        isFilterOpen ? "translate-y-0" : "translate-y-full"
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-title/10 px-5 py-5">
                        <h2 className="font-display text-2xl font-bold text-title">
                          {t.collection.filters}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setIsFilterOpen(false)}
                          aria-label="Close filters"
                          className="p-1 text-title/70 transition-colors hover:text-title"
                        >
                          <X className="h-8 w-8" strokeWidth={1.5} />
                        </button>
                      </div>

                      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-6">
                        <FilterSelect
                          label={t.collection.material}
                          value={selectedMaterial}
                          options={["All", ...productMaterials]}
                          allLabel={t.collection.all}
                          optionLabel={materialLabel}
                          onChange={setSelectedMaterial}
                        />
                        <FilterSelect
                          label={t.collection.color}
                          value={selectedColor}
                          options={["All", ...productColors]}
                          allLabel={t.collection.all}
                          optionLabel={colorLabel}
                          onChange={setSelectedColor}
                        />
                        <FilterSelect
                          label={t.collection.size}
                          value={selectedSize}
                          options={sizeOptions}
                          allLabel={t.collection.all}
                          onChange={setSelectedSize}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-title/10 bg-light px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="rounded-xl border border-title px-4 py-3 font-button text-xs tracking-[0.12em] uppercase text-title"
                        >
                          {t.collection.clear}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsFilterOpen(false)}
                          className="rounded-xl bg-title px-4 py-3 font-button text-xs tracking-[0.12em] uppercase text-light"
                        >
                          {t.collection.filters}
                        </button>
                      </div>
                    </div>
                    </div>
                </div>
              </div>
            </div>
        </aside>

        <div>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <CollectionProductCard
                  key={product.code}
                  product={product}
                  variantCount={variantCounts.get(product.code) ?? 1}
                  materialLabel={materialLabel}
                  colorLabel={colorLabel}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-4xl border border-dashed border-title/20 bg-brown/40 px-6 py-16 text-center">
              <p className="font-display text-3xl text-title font-bold mb-2">{t.collection.noMatches}</p>
              <p className="font-body text-base text-paragraph/70">
                {t.collection.noMatchesDescription}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function CollectionProductCard({
  product,
  variantCount,
  materialLabel,
  colorLabel,
}: {
  product: Product;
  variantCount: number;
  materialLabel: (value: string) => string;
  colorLabel: (value: string) => string;
}) {
  const { t } = useLanguage();
  const { addItem, hasItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const alreadyInCart = hasItem(product.imagePath);

  return (
    <article className="group overflow-hidden rounded-3xl border border-title/10 bg-light shadow-[0_16px_32px_rgba(18,38,28,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(18,38,28,0.12)]">
      <Link href={`/collection/${encodeURIComponent(product.code)}`} className="block">
        <div className="relative h-48 overflow-hidden bg-light sm:h-44 lg:h-60">
          <div className="absolute inset-0 bg-linear-to-t from-black/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <Image
            src={product.imagePath}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            quality={80}
            loading="lazy"
            className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03] sm:p-5"
          />
        </div>

        <div className="space-y-2 border-t border-button/10 p-3 sm:space-y-3 sm:p-4">
          <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <p className="font-button text-[9px] tracking-[0.18em] uppercase text-title/60">
                {product.code}
              </p>
              <h2 className="mt-1 truncate font-display text-base font-bold text-title sm:text-2xl">
                {product.name}
              </h2>
            </div>
            <p className="shrink-0 font-display text-base font-bold text-title sm:text-xl">
              {product.price}
            </p>
          </div>

          <div className="space-y-1.5 font-body text-xs text-paragraph sm:text-sm">
            <p>
              <span className="mr-2 font-button text-[9px] tracking-[0.18em] uppercase text-title/70">
                {t.collection.material}
              </span>
              {materialLabel(product.material)}
            </p>
            <p>
              <span className="mr-2 font-button text-[9px] tracking-[0.18em] uppercase text-title/70">
                {t.collection.color}
              </span>
              {colorLabel(product.color)}
            </p>
            <p>
              <span className="mr-2 font-button text-[9px] tracking-[0.18em] uppercase text-title/70">
                {t.collection.variants}
              </span>
              {variantCount}
            </p>
          </div>
        </div>
      </Link>

      <div className="flex flex-col gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
        <div className="inline-flex h-11 w-full items-center justify-between border border-title/20">
          <button
            type="button"
            aria-label={`${t.cart.quantity}: ${product.name} -`}
            disabled={quantity <= 1 || alreadyInCart}
            onClick={() => setQuantity((value) => value - 1)}
            className="inline-flex h-10 w-12 items-center justify-center text-title disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-8 text-center font-body text-sm" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`${t.cart.quantity}: ${product.name} +`}
            disabled={quantity >= 99 || alreadyInCart}
            onClick={() => setQuantity((value) => value + 1)}
            className="inline-flex h-10 w-12 items-center justify-center text-title disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <button
          type="button"
          disabled={alreadyInCart}
          onClick={() => addItem(product, quantity)}
          className="min-h-11 w-full bg-title px-2 font-button text-[9px] tracking-widest uppercase text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-title/60 sm:text-[10px]"
        >
          {alreadyInCart ? t.cart.alreadyInCart : t.cart.addToCart}
        </button>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  options,
  allLabel,
  optionLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  allLabel: string;
  optionLabel?: (value: string) => string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block font-button text-[10px] tracking-[0.18em] uppercase text-title/70">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-title/15 bg-brown px-3 py-3 font-body text-sm text-paragraph outline-none transition focus:border-title"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "All" ? allLabel : optionLabel?.(option) ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}
