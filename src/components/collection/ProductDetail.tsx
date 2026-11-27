"use client";

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { getProductDescription, products } from "@/lib/products";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";

type ProductDetailProps = {
  code: string;
};

export function ProductDetail({ code }: ProductDetailProps) {
  const { language, t } = useLanguage();
  const { addItem, hasItem } = useCart();
  const materialLabel = (value: string) =>
    t.collection.materials[value as keyof typeof t.collection.materials] ?? value;
  const colorLabel = (value: string) =>
    t.collection.colors[value as keyof typeof t.collection.colors] ?? value;
  const variants = useMemo(
    () => products.filter((product) => product.code === code),
    [code]
  );

  const [selectedVariantName, setSelectedVariantName] = useState<string>(
    variants[0]?.name ?? ""
  );

  const selectedVariant =
    variants.find((product) => product.name === selectedVariantName) ?? variants[0];

  if (!selectedVariant) {
    return null;
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <a
          href="/collection.html"
          className="inline-flex items-center gap-2 rounded-full border border-title/15 bg-light px-3 py-2 font-button text-[10px] tracking-[0.18em] uppercase text-title transition-shadow hover:shadow-[0px_0px_10px_rgba(18,10,10,0.12)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.productDetail.backToCollection}
        </a>

        <p className="font-button text-[10px] tracking-[0.2em] uppercase text-title/70">
          {variants.length} {t.productDetail.stylesAvailable}
        </p>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-title/10 bg-light shadow-[0_24px_60px_rgba(18,38,28,0.06)]">
        <div className="grid gap-6 bg-light p-4 sm:p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
          <div className="rounded-[1.5rem] bg-light p-3 sm:p-5">
            <div className="relative h-[360px] w-full overflow-hidden rounded-[1.25rem] bg-light sm:h-[420px] lg:h-[520px]">
              <Image
                src={selectedVariant.imagePath}
                alt={selectedVariant.name}
                fill
                className="object-contain p-6 border border-black/20 rounded-[1.2rem]"
              />
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
              {variants.map((variant) => (
                <button
                  key={variant.name}
                  type="button"
                  onClick={() => setSelectedVariantName(variant.name)}
                  className={`overflow-hidden rounded-xl border transition-all ${
                    selectedVariant.name === variant.name
                      ? "border-title bg-light shadow-md"
                      : "border-title/15 bg-white/70 hover:border-title/50"
                  }`}
                >
                  <div className="relative h-20 w-full bg-light cursor-pointer">
                    <Image
                      src={variant.imagePath}
                      alt={variant.name}
                      fill
                      className="object-contain p-2 br"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-[1.5rem] bg-light p-4 sm:p-5">
            <div className="mb-4 border-b border-title/10 pb-4">
              <p className="font-button text-[10px] tracking-[0.25em] uppercase text-title/65">
                {selectedVariant.code}
              </p>
              <h1 className="pb-4 font-display text-4xl font-bold text-title leading-none sm:text-5xl max-[321px]:text-[1.5rem]">
                {selectedVariant.name}
              </h1>
              {getProductDescription(selectedVariant, language) && (
                <p className="max-w-xl font-body text-base leading-relaxed text-paragraph/80">
                  {getProductDescription(selectedVariant, language)}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pb-4">
              <div>
                <p className="font-button text-[10px] tracking-[0.18em] uppercase text-title/65">
                  {t.productDetail.price}
                </p>
                <div className="mt-1 flex items-center gap-3">
                  <span className="font-display text-3xl font-bold text-title">
                    {selectedVariant.price}
                  </span>
                  {/* <span className="font-body text-sm text-paragraph/60 line-through">
                    €49.99
                  </span> */}
                </div>
              </div>

              {/* <span className="rounded-full bg-[#e85d5d] px-3 py-1.5 font-button text-[10px] tracking-[0.18em] uppercase text-white">
                Save 30%
              </span> */}
            </div>

            <div className="space-y-3 border-b border-title/10 pb-5 font-body text-base text-paragraph">
              <p>
                <span className="font-button text-[10px] tracking-[0.18em] uppercase text-title/70 mr-2">
                  {t.productDetail.material}
                </span>
                {materialLabel(selectedVariant.material)}
              </p>
              <p>
                <span className="font-button text-[10px] tracking-[0.18em] uppercase text-title/70 mr-2">
                  {t.productDetail.size}
                </span>
                {selectedVariant.size}
              </p>
              <p>
                <span className="font-button text-[10px] tracking-[0.18em] uppercase text-title/70 mr-2">
                  {t.productDetail.color}
                </span>
                {colorLabel(selectedVariant.color)}
              </p>
            </div>

            <div className="mt-5">
              <p className="mb-3 font-button text-[10px] tracking-[0.2em] uppercase text-title/70">
                {t.productDetail.availableStyles}
              </p>

              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => (
                  <button
                    key={`${variant.name}-style`}
                    type="button"
                    onClick={() => setSelectedVariantName(variant.name)}
                    className={`rounded-full border px-3 py-2 text-xs transition-all ${
                      selectedVariant.name === variant.name
                        ? "border-title bg-title text-white cursor-pointer"
                        : "border-title/15 bg-light text-title hover:border-title/50 cursor-pointer"
                    }`}
                  >
                    {colorLabel(variant.color)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => addItem(selectedVariant)}
              disabled={hasItem(selectedVariant.imagePath)}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-title px-4 py-3 font-button text-xs tracking-[0.16em] uppercase text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {hasItem(selectedVariant.imagePath) ? t.cart.added : t.cart.addToCart}
            </button>
          </div>
        </div>
      </div>

    </section>
  );
}
