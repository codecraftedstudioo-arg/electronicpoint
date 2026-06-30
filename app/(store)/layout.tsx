import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { NavbarWrapper } from "@/components/layout/NavbarWrapper";
import { FooterWrapper } from "@/components/layout/FooterWrapper";
import { PriceTickerWrapper } from "@/components/layout/PriceTickerWrapper";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WhatsAppFabWrapper } from "@/components/contact/WhatsAppFabWrapper";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider>
      <CartProvider>
        <div className="flex min-h-full flex-col">
          <PriceTickerWrapper />
          <NavbarWrapper />
          <main className="flex-1">{children}</main>
          <FooterWrapper />
          <CartDrawer />
          <WhatsAppFabWrapper />
          <GoogleAnalytics />
          <ServiceWorkerRegister />
        </div>
      </CartProvider>
    </ThemeProvider>
  );
}
