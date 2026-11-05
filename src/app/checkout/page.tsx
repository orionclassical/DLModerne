import { CheckoutPage } from "@/components/cart/CheckoutPage";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function CheckoutRoute() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-light pt-18">
        <CheckoutPage />
      </main>
      <Footer />
    </>
  );
}