"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { products } from "@/lib/products";

function parsePrice(price: string) {
  return Number(price.replace(/[^\d,.-]/g, "").replace(",", ".")) || 0;
}

export function CartPage() {
  const { language, t } = useLanguage();
  const { items, setQuantity, removeItem } = useCart();
  const colorLabel = (value: string) =>
    t.collection.colors[value as keyof typeof t.collection.colors] ?? value;

  const cartProducts = items.flatMap((item) => {
    const product = products.find((entry) => entry.imagePath === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const itemCount = cartProducts.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartProducts.reduce(
    (total, item) => total + parsePrice(item.product.price) * item.quantity,
    0,
  );
  const currency = new Intl.NumberFormat(language === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-title/10 pb-5">
        <div>
          <p className="mb-2 font-button text-[10px] tracking-[0.24em] uppercase text-title/65">
            {t.cart.items}: {itemCount}
          </p>
          <h1 className="font-display text-4xl font-bold leading-none text-title sm:text-5xl">
            {t.cart.title}
          </h1>
        </div>
        <ShoppingBag className="mb-1 h-7 w-7 text-title/70" strokeWidth={1.4} />
      </div>

      {cartProducts.length === 0 ? (
        <div className="py-16 text-center">
          <h2 className="font-display text-3xl font-bold text-title">{t.cart.emptyTitle}</h2>
          <p className="mt-3 font-body text-base text-paragraph/75">{t.cart.emptyDescription}</p>
          <a
            href="/collection.html"
            className="mt-7 inline-flex items-center justify-center bg-title px-6 py-3 font-button text-xs tracking-[0.14em] uppercase text-white transition-opacity hover:opacity-90"
          >
            {t.cart.continueShopping}
          </a>
        </div>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
          <div>
            <div className="divide-y divide-title/10 border-y border-title/10">
              {cartProducts.map(({ product, quantity }) => (
                <article key={product.imagePath} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-6">
                  <div className="relative aspect-square overflow-hidden bg-white">
                    <Image
                      src={product.imagePath}
                      alt={product.name}
                      fill
                      sizes="112px"
                      className="object-contain p-2"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="font-button text-[10px] tracking-[0.18em] uppercase text-title/60">
                        {product.code}
                      </p>
                      <h2 className="mt-1 truncate font-display text-xl font-bold text-title">
                        {product.name}
                      </h2>
                      <p className="mt-1 font-body text-sm text-paragraph/75">{colorLabel(product.color)}</p>
                      <p className="mt-2 font-body text-sm text-paragraph">
                        {currency.format(parsePrice(product.price))}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex h-10 items-center border border-title/20">
                        <button
                          type="button"
                          aria-label={`${t.cart.quantity}: ${product.name} -`}
                          disabled={quantity <= 1}
                          onClick={() => setQuantity(product.imagePath, quantity - 1)}
                          className="inline-flex h-10 w-9 items-center justify-center text-title disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-8 text-center font-body text-sm" aria-live="polite">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`${t.cart.quantity}: ${product.name} +`}
                          disabled={quantity >= 99}
                          onClick={() => setQuantity(product.imagePath, quantity + 1)}
                          className="inline-flex h-10 w-9 items-center justify-center text-title disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.imagePath)}
                        aria-label={`${t.cart.remove}: ${product.name}`}
                        className="inline-flex h-10 w-10 items-center justify-center text-title/70 transition-colors hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <a
              href="/collection.html"
              className="mt-5 inline-block font-button text-[10px] tracking-[0.16em] uppercase text-title underline underline-offset-4"
            >
              {t.cart.continueShopping}
            </a>
          </div>

          <div className="lg:sticky lg:top-24">
            <div className="border-t-2 border-title bg-white/70 p-5 sm:p-6">
              <h2 className="font-display text-2xl font-bold text-title">{t.cart.orderReview}</h2>
              <div className="mt-5 flex items-center justify-between gap-4 border-b border-title/10 pb-4 font-body text-sm text-paragraph">
                <span>{t.cart.subtotal}</span>
                <span className="font-semibold text-title">{currency.format(subtotal)}</span>
              </div>
              <p className="mt-4 font-body text-xs leading-relaxed text-paragraph/75">
                {t.cart.orderDisclaimer}
              </p>
              <a
                href="/checkout.html"
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center bg-title px-4 py-3 text-center font-button text-xs tracking-[0.14em] uppercase text-white transition-opacity hover:opacity-90"
              >
                {t.cart.continueToCheckout}
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}