import Link from "next/link";
import { NAVIGATION } from "@/data/navigation";

type Settings = {
  phone: string;
  email: string;
  address: string;
  instagram: string;
  whatsapp: string;
};

export function Footer({ settings }: { settings: Settings }) {
  const instagramHandle = settings.instagram.replace(/\/$/, "").split("/").pop() ?? "";

  return (
    <footer className="theme-surface border-t border-ep-border bg-ep-section">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <p className="text-lg font-semibold text-ep-text">Electronic Point</p>
          <p className="mt-2 text-sm text-ep-muted">
            Tecnología premium en Palermo, Buenos Aires.
          </p>
          <p className="mt-4 text-sm text-ep-muted">{settings.address}</p>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-ep-muted">
            Navegación
          </p>
          <ul className="mt-4 space-y-2">
            {NAVIGATION.filter((n) => !n.external).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-ep-text/80 transition-colors hover:text-ep-green"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-ep-muted">
            Contacto
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ep-text/80">
            <li>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-ep-green">
                {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="hover:text-ep-green">
                {settings.email}
              </a>
            </li>
            <li>
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ep-green"
              >
                @{instagramHandle}
              </a>
            </li>
            <li>
              <Link href="/cuenta/" className="hover:text-ep-green">
                Mi cuenta
              </Link>
            </li>
            <li>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ep-green"
              >
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ep-border py-4 text-center text-xs text-ep-muted">
        © {new Date().getFullYear()} Electronic Point. Todos los derechos reservados.
      </div>
    </footer>
  );
}
