"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { useLanguage } from "@/context/LanguageContext";

type Product = {
  name: string;
  code: string;
  size: string;
  material: string;
  color: string;
  price: string;
  imagePath: string;
};

const products: Product[] = [
  { name: "BRM01", code: "BRM01", size: "Medium, L10 x H8", material: "Sabutan", color: "Black", price: "140€", imagePath: "/img/collection/BRM01.svg" },
  { name: "BRA01", code: "BRA01", size: "Small, L10 x H9", material: "Sabutan", color: "Stripe Black/White", price: "130€", imagePath: "/img/collection/BRA01.svg" },
  { name: "BRM02", code: "BRM02", size: "L5 x H4.5", material: "Sabutan", color: "Black", price: "130€", imagePath: "/img/collection/BRM02.svg" },
  { name: "Anmut", code: "BRK01", size: "H12 x 3", material: "Buntal Fiber", color: "Black", price: "140€", imagePath: "/img/collection/BRK01-A.svg" },
  { name: "BRK01-B", code: "BRK01", size: "H12 x 3", material: "Buntal Fiber", color: "Off-white", price: "140€", imagePath: "/img/collection/BRK01-B.svg" },
  { name: "BRM03", code: "BRM03", size: "L14 x H10", material: "Sabutan", color: "Black", price: "140€", imagePath: "/img/collection/BRM03.svg" },
  { name: "BRJ01", code: "BRJ01", size: "L11 x H8", material: "Buntal Fiber", color: "Black with White", price: "140€", imagePath: "/img/collection/BRJ01.svg" },
  { name: "BRA02", code: "BRA02", size: "9x12", material: "Sabutan", color: "Pink", price: "140€", imagePath: "/img/collection/BRA02.svg" },
  { name: "BASB01", code: "BASB01", size: "9.5x14", material: "Sabutan", color: "Red with Dark Brown Handle", price: "130€", imagePath: "/img/collection/BASB01.svg" },
  { name: "BAS01-A", code: "BAS01", size: "8.5x10", material: "Sabutan", color: "Black with Blue", price: "120€", imagePath: "/img/collection/BAS01-A.svg" },
  { name: "BAS01-B", code: "BAS01", size: "8.5x10", material: "Sabutan", color: "Black with Orange", price: "120€", imagePath: "/img/collection/BAS01-B.svg" },
  { name: "Naturzauber", code: "BAP01", size: "10.5x12", material: "Pandan Leaves with Wood Handle", color: "Cream/Off-white Woven Accents", price: "120€", imagePath: "/img/collection/BAP01.svg" },
  { name: "BAP02", code: "BAP02", size: "11x13.5", material: "Pandan Leaves", color: "Navy Blue", price: "120€", imagePath: "/img/collection/BAP02.svg" },
  { name: "Bella", code: "BAPS04", size: "8.5x8.5", material: "Pandan Leaves", color: "Cream/Off-white Woven Accents", price: "120€", imagePath: "/img/collection/BAPS04.svg" },
  { name: "BAPHP01", code: "BAPHP01", size: "11x15", material: "Handwoven Pandan", color: "Cream/Off-white Woven Accents", price: "120€", imagePath: "/img/collection/BAPHP01.svg" },
  { name: "Florentia", code: "BAPT01", size: "12x8", material: "Pandan Leaves", color: "Cream/Off-white Woven Accents", price: "120€", imagePath: "/img/collection/BAPT01.svg" },
  { name: "BZ001", code: "BZ001", size: "10x11", material: "Sabutan", color: "Cream/Off-white Woven Accents", price: "140€", imagePath: "/img/old-collection/BZ001.png" },
  { name: "Abendzauber", code: "BZ002", size: "9x14", material: "Buntal Fiber", color: "Dark Brown / Black Stripes", price: "140€", imagePath: "/img/collection/BZ002-A.svg" },
  { name: "Naturale", code: "BZ002", size: "9x14", material: "Sabutan", color: "Cream/Off-white Woven Accents", price: "140€", imagePath: "/img/collection/BZ002-B.svg" },
  { name: "FP001", code: "FP001", size: "5.5x12", material: "Pandan", color: "Black/White Woven Accents", price: "110€", imagePath: "/img/collection/FP001.svg" },
  { name: "MSb001-A", code: "MSb001", size: "9x8", material: "Pandan", color: "Black with White Woven Accents", price: "70€", imagePath: "/img/collection/Msb001-A.svg" },
  { name: "MSb001-B", code: "MSb001", size: "9x8", material: "Pandan", color: "Black with White Woven Accents", price: "70€", imagePath: "/img/collection/Msb001-B.svg" },
];

export function ShopByStyle() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { t } = useLanguage();

  const scroll = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: direction === "left" ? -240 : 240,
      behavior: "smooth",
    });
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % products.length
    );
  };

  const handlePrevious = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + products.length) % products.length
    );
  };

  return (
    <section id="collection" className="scroll-mt-22 bg-light py-20">
      <div className="mx-auto max-w-6xl px-8 text-center mb-12">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-title mb-4 max-[321px]:text-[1.3rem]">
          {t.shop.heading}
        </h2>
        <p className="font-body text-sm text-paragraph max-w-xl mx-auto leading-relaxed">
          {t.shop.description}
        </p>
      </div>

      <div className="relative mx-auto max-w-6xl px-6">
        <button
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="hidden xl:flex cursor-pointer absolute -left-12 top-1/2 -translate-y-1/2 z-10 w-15 h-15 rounded-full bg-light-background border border-title items-center justify-center shadow-sm hover:bg-brown-background transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-title" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth px-6 md:px-12 py-2 [scrollbar-width:none]"
        >
          {products.map((product, index) => (
            <ProductCard
              key={product.name}
              {...product}
              viewLabel={t.shop.view}
            />
          ))}
        </div>

        <button
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="hidden xl:flex cursor-pointer absolute -right-12 top-1/2 -translate-y-1/2 z-10 w-15 h-15 rounded-full bg-light-background border border-title items-center justify-center shadow-sm hover:bg-brown-background transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-title" />
        </button>
      </div>

      <ProductModal
        product={selectedIndex !== null ? products[selectedIndex] : null}
        onClose={() => setSelectedIndex(null)}
        onNext={handleNext}
        onPrevious={handlePrevious}
      />
    </section>
  );
}