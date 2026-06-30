export type SiteSettingsFields = {
  whatsapp?: string;
  phone?: string;
  email?: string;
  address?: string;
  hours?: string;
  instagram?: string;
  paymentMethods?: string;
};

export function pickSiteSettingsUpdate(body: Record<string, unknown>): SiteSettingsFields {
  const data: SiteSettingsFields = {};

  if (typeof body.whatsapp === "string") data.whatsapp = body.whatsapp.trim();
  if (typeof body.phone === "string") data.phone = body.phone.trim();
  if (typeof body.email === "string") data.email = body.email.trim().toLowerCase();
  if (typeof body.address === "string") data.address = body.address.trim();
  if (typeof body.hours === "string") data.hours = body.hours.trim();
  if (typeof body.instagram === "string") data.instagram = body.instagram.trim();
  if (typeof body.paymentMethods === "string") {
    data.paymentMethods = body.paymentMethods.trim();
  }

  return data;
}

export type HeroContentFields = {
  badge?: string;
  title?: string;
  titleAccent?: string;
  subtitle?: string;
  ctaPrimary?: string;
  ctaPrimaryUrl?: string;
  ctaSecondary?: string;
  ctaSecondaryUrl?: string;
  image?: string | null;
};

export function pickHeroContentUpdate(body: Record<string, unknown>): HeroContentFields {
  const data: HeroContentFields = {};

  if (typeof body.badge === "string") data.badge = body.badge.trim();
  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.titleAccent === "string") data.titleAccent = body.titleAccent.trim();
  if (typeof body.subtitle === "string") data.subtitle = body.subtitle.trim();
  if (typeof body.ctaPrimary === "string") data.ctaPrimary = body.ctaPrimary.trim();
  if (typeof body.ctaPrimaryUrl === "string") {
    data.ctaPrimaryUrl = body.ctaPrimaryUrl.trim();
  }
  if (typeof body.ctaSecondary === "string") {
    data.ctaSecondary = body.ctaSecondary.trim();
  }
  if (typeof body.ctaSecondaryUrl === "string") {
    data.ctaSecondaryUrl = body.ctaSecondaryUrl.trim();
  }
  if (body.image === null) data.image = null;
  else if (typeof body.image === "string") data.image = body.image.trim() || null;

  return data;
}

export type BannerFields = {
  title?: string;
  subtitle?: string;
  image?: string | null;
  buttonText?: string | null;
  buttonUrl?: string | null;
  sortOrder?: number;
  active?: boolean;
};

export function pickBannerUpdate(body: Record<string, unknown>): BannerFields {
  const data: BannerFields = {};

  if (typeof body.title === "string") data.title = body.title.trim();
  if (typeof body.subtitle === "string") data.subtitle = body.subtitle.trim();
  if (body.image === null) data.image = null;
  else if (typeof body.image === "string") data.image = body.image.trim() || null;
  if (body.buttonText === null) data.buttonText = null;
  else if (typeof body.buttonText === "string") {
    data.buttonText = body.buttonText.trim() || null;
  }
  if (body.buttonUrl === null) data.buttonUrl = null;
  else if (typeof body.buttonUrl === "string") {
    data.buttonUrl = body.buttonUrl.trim() || null;
  }
  if (typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)) {
    data.sortOrder = Math.round(body.sortOrder);
  }
  if (typeof body.active === "boolean") data.active = body.active;

  return data;
}

export type BannerCreateFields = {
  title: string;
  subtitle: string;
  image: string | null;
  buttonText: string | null;
  buttonUrl: string | null;
  active: boolean;
  sortOrder: number;
};

export function pickBannerCreate(
  body: Record<string, unknown>,
  sortOrder: number,
): BannerCreateFields {
  if (typeof body.title !== "string" || !body.title.trim()) {
    throw new Error("El título del banner es obligatorio");
  }

  return {
    title: body.title.trim(),
    subtitle: typeof body.subtitle === "string" ? body.subtitle.trim() : "",
    image:
      typeof body.image === "string" && body.image.trim() ? body.image.trim() : null,
    buttonText:
      typeof body.buttonText === "string" && body.buttonText.trim()
        ? body.buttonText.trim()
        : null,
    buttonUrl:
      typeof body.buttonUrl === "string" && body.buttonUrl.trim()
        ? body.buttonUrl.trim()
        : null,
    active: typeof body.active === "boolean" ? body.active : true,
    sortOrder,
  };
}
