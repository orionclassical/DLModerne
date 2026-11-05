import { CartPage } from "@/components/cart/CartPage";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function CartRoute() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-light pt-[72px]">
        <CartPage />
      </main>
      <Footer />
    </>
  );
}