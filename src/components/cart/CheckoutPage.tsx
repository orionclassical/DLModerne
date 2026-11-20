"use client";

import Image from "next/image";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { products } from "@/lib/products";

type FormFields = {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  streetAddress: string;
  addressDetails: string;
  postalCode: string;
  city: string;
  phone: string;
  message: string;
  receiveOffers: boolean;
};

const countries = [
  "Germany",
  "Austria",
  "Belgium",
  "Denmark",
  "France",
  "Ireland",
  "Italy",
  "Luxembourg",
  "Netherlands",
  "Spain",
  "Sweden",
  "Switzerland",
  "United Kingdom",
  "United States",
];

function parsePrice(price: string) {
  return Number(price.replace(/[^\d,.-]/g, "").replace(",", ".")) || 0;
}

export function CheckoutPage() {
  const { language, t } = useLanguage();
  const { items, clearCart } = useCart();
  const [form, setForm] = useState<FormFields>({
    firstName: "",
    lastName: "",
    email: "",
    country: "Germany",
    streetAddress: "",
    addressDetails: "",
    postalCode: "",
    city: "",
    phone: "",
    message: "",
    receiveOffers: false,
  });
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const cartProducts = items.flatMap((item) => {
    const product = products.find((entry) => entry.imagePath === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = cartProducts.reduce(
    (total, item) => total + parsePrice(item.product.price) * item.quantity,
    0,
  );
  const currency = new Intl.NumberFormat(language === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
  });

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      setNotice({ type: "error", text: t.cart.configurationError });
      return;
    }

    setIsSending(true);
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { error } = await supabase.functions.invoke("submit-order", {
        body: {
          name: `${form.firstName.trim()} ${form.lastName.trim()}`,
          email: form.email,
          phone: form.phone,
          country: form.country,
          streetAddress: form.streetAddress,
          addressDetails: form.addressDetails,
          postalCode: form.postalCode,
          city: form.city,
          message: form.message,
          receiveOffers: form.receiveOffers,
          language,
          items: cartProducts.map(({ product, quantity }) => ({
            productId: product.imagePath,
            name: product.name,
            code: product.code,
            quantity,
          })),
        },
      });

      if (error) {
        let saved = false;
        if (error.context instanceof Response) {
          const responseBody = (await error.context.clone().json().catch(() => null)) as
            | { saved?: boolean }
            | null;
          saved = responseBody?.saved === true;
        }
        throw new Error(saved ? t.cart.savedEmailError : t.cart.orderError);
      }

      clearCart();
      setNotice({ type: "success", text: `${t.cart.successTitle}. ${t.cart.successDescription}` });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : t.cart.orderError,
      });
    } finally {
      setIsSending(false);
    }
  };

  const inputClassName = "mt-2 block min-h-11 w-full border border-title/20 bg-light px-3 font-body text-base normal-case tracking-normal text-paragraph outline-none focus:border-title";
  const labelClassName = "block font-button text-[10px] tracking-[0.12em] uppercase text-title/75";

  if (cartProducts.length === 0 && notice?.type !== "success") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-bold text-title">{t.cart.emptyTitle}</h1>
        <p className="mt-3 font-body text-base text-paragraph/75">{t.cart.emptyDescription}</p>
        <a
          href="/cart.html"
          className="mt-7 inline-flex min-h-12 items-center justify-center bg-title px-6 py-3 font-button text-xs tracking-[0.14em] uppercase text-white"
        >
          {t.cart.backToCart}
        </a>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <a href="/cart.html" className="mb-6 inline-flex items-center gap-2 font-button text-[10px] tracking-[0.14em] uppercase text-title">
        <ArrowLeft className="h-4 w-4" />
        {t.cart.backToCart}
      </a>
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-title/10 pb-5">
        <h1 className="font-display text-4xl font-bold leading-none text-title sm:text-5xl">
          {t.cart.checkoutTitle}
        </h1>
        <ShoppingBag className="mb-1 h-7 w-7 text-title/70" strokeWidth={1.4} />
      </div>

      {notice && (
        <div
          role="status"
          className={`mb-6 border px-4 py-3 font-body text-sm ${
            notice.type === "success"
              ? "border-green-800/20 bg-green-50 text-green-900"
              : "border-red-800/20 bg-red-50 text-red-900"
          }`}
        >
          {notice.text}
        </div>
      )}

      {cartProducts.length > 0 && (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <form onSubmit={submitOrder} className="space-y-5">
            <section aria-labelledby="contact-information-heading">
              <h2 id="contact-information-heading" className="mb-4 font-display text-2xl font-bold text-title">
                {t.cart.contactInformation}
              </h2>
              <div className="space-y-4">
                <label className={labelClassName}>
                  {t.cart.email} *
                  <input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClassName} />
                </label>
                <label className={labelClassName}>
                  {t.cart.phone}
                  <input type="tel" maxLength={30} autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClassName} />
                </label>
                <label className="flex items-start gap-3 py-1 font-body text-sm text-paragraph">
                  <input type="checkbox" checked={form.receiveOffers} onChange={(event) => setForm({ ...form, receiveOffers: event.target.checked })} className="mt-0.5 h-4 w-4 accent-title" />
                  <span>{t.cart.receiveOffers}</span>
                </label>
              </div>
            </section>

            <section aria-labelledby="delivery-heading" className="border-t border-title/10 pt-5">
              <h2 id="delivery-heading" className="mb-4 font-display text-2xl font-bold text-title">
                {t.cart.delivery}
              </h2>
              <div className="space-y-4">
                <label className={labelClassName}>
                  {t.cart.countryRegion} *
                  <select required autoComplete="country-name" value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} className={inputClassName}>
                    {countries.map((country) => (
                      <option key={country} value={country}>
                        {t.cart.countries[country as keyof typeof t.cart.countries]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={labelClassName}>
                    {t.cart.firstName} *
                    <input required maxLength={60} autoComplete="given-name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} className={inputClassName} />
                  </label>
                  <label className={labelClassName}>
                    {t.cart.lastName} *
                    <input required maxLength={60} autoComplete="family-name" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} className={inputClassName} />
                  </label>
                </div>
                <label className={labelClassName}>
                  {t.cart.streetAddress} *
                  <input required maxLength={180} autoComplete="address-line1" value={form.streetAddress} onChange={(event) => setForm({ ...form, streetAddress: event.target.value })} className={inputClassName} />
                </label>
                <label className={labelClassName}>
                  {t.cart.addressDetails}
                  <input maxLength={120} autoComplete="address-line2" value={form.addressDetails} onChange={(event) => setForm({ ...form, addressDetails: event.target.value })} className={inputClassName} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={labelClassName}>
                    {t.cart.postalCode} *
                    <input required maxLength={20} autoComplete="postal-code" value={form.postalCode} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} className={inputClassName} />
                  </label>
                  <label className={labelClassName}>
                    {t.cart.city} *
                    <input required maxLength={100} autoComplete="address-level2" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className={inputClassName} />
                  </label>
                </div>
                <label className={labelClassName}>
                  {t.cart.message}
                  <textarea rows={3} maxLength={1000} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder={t.cart.messagePlaceholder} className="mt-2 block w-full resize-y border border-title/20 bg-light px-3 py-2 font-body text-base normal-case tracking-normal text-paragraph outline-none focus:border-title" />
                </label>
              </div>
            </section>

            <p className="font-body text-xs leading-relaxed text-paragraph/75">{t.cart.orderDisclaimer}</p>
            <button type="submit" disabled={isSending || cartProducts.length === 0} className="min-h-12 w-full bg-title px-4 py-3 font-button text-xs tracking-[0.14em] uppercase text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60">
              {isSending ? t.cart.sending : t.cart.submit}
            </button>
          </form>

          <aside className="border-t-2 border-title bg-white/70 p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-bold text-title">{t.cart.orderReview}</h2>
            <div className="mt-4 divide-y divide-title/10 border-y border-title/10">
              {cartProducts.map(({ product, quantity }) => (
                <div key={product.imagePath} className="flex items-center gap-3 py-4">
                  <div className="relative h-16 w-16 shrink-0 bg-light">
                    <Image src={product.imagePath} alt={product.name} fill sizes="64px" className="object-contain p-1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-bold text-title">{product.name}</p>
                    <p className="font-body text-sm text-paragraph/75">{product.code} · {quantity}</p>
                  </div>
                  <p className="shrink-0 font-body text-sm text-title">
                    {currency.format(parsePrice(product.price) * quantity)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 pt-4 font-body text-sm text-paragraph">
              <span>{t.cart.subtotal}</span>
              <span className="font-semibold text-title">{currency.format(subtotal)}</span>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}