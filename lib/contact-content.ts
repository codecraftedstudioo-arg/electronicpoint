export type ContactSubject =
  | "compra"
  | "cotizar"
  | "pedido"
  | "garantia"
  | "otro";

export const CONTACT_SUBJECTS: { id: ContactSubject; label: string; waText: string }[] = [
  {
    id: "compra",
    label: "Quiero comprar",
    waText: "Hola! Quiero consultar por un producto para comprar.",
  },
  {
    id: "cotizar",
    label: "Cotizar iPhone",
    waText: "Hola! Quiero cotizar mi iPhone usado.",
  },
  {
    id: "pedido",
    label: "Estado de pedido",
    waText: "Hola! Quiero consultar el estado de mi pedido.",
  },
  {
    id: "garantia",
    label: "Garantía / soporte",
    waText: "Hola! Necesito ayuda con garantía o soporte de un producto.",
  },
  {
    id: "otro",
    label: "Otra consulta",
    waText: "Hola! Tengo una consulta.",
  },
];

export function getSubjectLabel(id: string): string {
  return CONTACT_SUBJECTS.find((s) => s.id === id)?.label ?? id;
}

export function buildWhatsAppUrl(whatsapp: string, text: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}

export const CONTACT_FAQS = [
  {
    question: "¿Hacen envíos a todo el país?",
    answer:
      "Sí, realizamos envíos a todo Argentina. El costo y el tiempo de entrega dependen de tu ubicación. En compras mayores a $120.000 el envío es gratis.",
  },
  {
    question: "¿Cómo cotizo mi iPhone usado?",
    answer:
      "Podés iniciar una cotización desde la sección Cotizar o escribirnos por WhatsApp con el modelo, capacidad, estado de batería y detalles del equipo. Te respondemos en minutos.",
  },
  {
    question: "¿Qué garantía tienen los iPhones usados?",
    answer:
      "Los iPhones usados incluyen 3 meses de garantía. Todos los equipos son revisados antes de la venta.",
  },
  {
    question: "¿Puedo retirar en el local?",
    answer:
      "Sí, podés retirar sin costo en Costa Rica 5509, Palermo, CABA. Coordinamos el horario por WhatsApp.",
  },
  {
    question: "¿Qué medios de pago aceptan?",
    answer:
      "Aceptamos efectivo, transferencia bancaria, tarjetas de crédito y débito (3 y 6 cuotas sin interés), y Mercado Pago según disponibilidad.",
  },
  {
    question: "¿Cuál es el horario de atención?",
    answer:
      "Lunes a viernes de 10:00 a 19:00 y sábados de 10:00 a 14:00. Los feriados pueden variar; consultanos por WhatsApp.",
  },
] as const;

export const STORE_MAP_EMBED =
  "https://maps.google.com/maps?q=Costa+Rica+5509,+Palermo,+Buenos+Aires&t=&z=15&ie=UTF8&iwloc=&output=embed";

export const STORE_MAP_LINK =
  "https://www.google.com/maps/search/?api=1&query=Costa+Rica+5509,+Palermo,+Buenos+Aires";

export const STORE_IMAGE = {
  src: "/images/store/store-3.webp",
  alt: "Local Electronic Point en Palermo",
} as const;
