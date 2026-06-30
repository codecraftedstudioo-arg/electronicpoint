"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useCart } from "@/context/CartContext";
import type {
  AddressForm,
  CheckoutStep,
  CustomerForm,
  PaymentMethodId,
  ShippingMethodId,
} from "@/lib/checkout-types";
import { CHECKOUT_STEPS } from "@/lib/checkout-types";
import { calculateOrderTotals, calculateSubtotal, calculateDiscount } from "@/lib/checkout-totals";
import { quoteShippingOptions } from "@/lib/shipping";

const STORAGE_KEY = "ep-checkout-draft";

const emptyCustomer: CustomerForm = {
  name: "",
  email: "",
  phone: "",
  dni: "",
};

const emptyAddress: AddressForm = {
  address: "",
  city: "",
  province: "",
  postalCode: "",
  notes: "",
};

type CheckoutContextValue = {
  step: CheckoutStep;
  stepIndex: number;
  steps: typeof CHECKOUT_STEPS;
  customer: CustomerForm;
  address: AddressForm;
  shippingMethod: ShippingMethodId | null;
  paymentMethod: PaymentMethodId | null;
  shippingQuotes: ReturnType<typeof quoteShippingOptions>;
  totals: ReturnType<typeof calculateOrderTotals>;
  errors: Record<string, string>;
  setCustomer: (data: Partial<CustomerForm>) => void;
  setAddress: (data: Partial<AddressForm>) => void;
  setShippingMethod: (method: ShippingMethodId) => void;
  setPaymentMethod: (method: PaymentMethodId) => void;
  goNext: () => boolean;
  goBack: () => void;
  goToStep: (step: CheckoutStep) => void;
  validateStep: (step: CheckoutStep) => Record<string, string>;
  clearErrors: () => void;
};

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

function loadDraft(): Partial<{
  customer: CustomerForm;
  address: AddressForm;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  step: CheckoutStep;
}> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const { items } = useCart();
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<CheckoutStep>("cart");
  const [customer, setCustomerState] = useState<CustomerForm>(emptyCustomer);
  const [address, setAddressState] = useState<AddressForm>(emptyAddress);
  const [shippingMethod, setShippingMethodState] = useState<ShippingMethodId | null>(null);
  const [paymentMethod, setPaymentMethodState] = useState<PaymentMethodId | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const draft = loadDraft();
    if (draft.customer) setCustomerState(draft.customer);
    if (draft.address) setAddressState(draft.address);
    if (draft.shippingMethod) setShippingMethodState(draft.shippingMethod);
    if (draft.paymentMethod) setPaymentMethodState(draft.paymentMethod);
    const draftStep = draft.step as CheckoutStep | "address" | undefined;
    if (draftStep === "address") setStep("customer");
    else if (draftStep) setStep(draftStep);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ customer, address, shippingMethod, paymentMethod, step }),
    );
  }, [customer, address, shippingMethod, paymentMethod, step, hydrated]);

  const subtotalAfterDiscount = useMemo(() => {
    const sub = calculateSubtotal(items);
    const disc = calculateDiscount(items);
    return sub - disc;
  }, [items]);

  const shippingQuotes = useMemo(
    () =>
      quoteShippingOptions({
        province: address.province,
        city: address.city,
        postalCode: address.postalCode,
        subtotalAfterDiscount,
        items,
      }),
    [address.province, address.city, address.postalCode, subtotalAfterDiscount, items],
  );

  const selectedShippingCost = useMemo(() => {
    if (!shippingMethod) return undefined;
    return shippingQuotes.find((q) => q.method === shippingMethod)?.cost;
  }, [shippingMethod, shippingQuotes]);

  const totals = useMemo(
    () => calculateOrderTotals(items, shippingMethod, selectedShippingCost),
    [items, shippingMethod, selectedShippingCost],
  );

  const stepIndex = CHECKOUT_STEPS.findIndex((s) => s.id === step);

  const validateStep = useCallback(
    (target: CheckoutStep): Record<string, string> => {
      const nextErrors: Record<string, string> = {};

      switch (target) {
        case "cart":
          if (items.length === 0) nextErrors.cart = "Agregá productos al carrito";
          break;
        case "customer":
          if (!customer.name.trim()) nextErrors.name = "Ingresá tu nombre y apellido";
          if (!customer.email.trim()) nextErrors.email = "Ingresá tu email";
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
            nextErrors.email = "Email inválido";
          }
          if (!customer.phone.trim()) nextErrors.phone = "Ingresá tu teléfono";
          if (!address.address.trim()) nextErrors.address = "Ingresá tu dirección";
          if (!address.city.trim()) nextErrors.city = "Ingresá tu ciudad";
          if (!address.province.trim()) nextErrors.province = "Seleccioná tu provincia";
          if (!address.postalCode.trim()) nextErrors.postalCode = "Ingresá tu código postal";
          break;
        case "shipping":
          if (!shippingMethod) nextErrors.shippingMethod = "Seleccioná un método de envío";
          break;
        case "payment":
          if (!paymentMethod) nextErrors.paymentMethod = "Seleccioná un método de pago";
          break;
        case "confirm":
          break;
      }

      return nextErrors;
    },
    [items.length, customer, address, shippingMethod, paymentMethod],
  );

  const goNext = useCallback(() => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return false;
    }
    setErrors({});
    const idx = CHECKOUT_STEPS.findIndex((s) => s.id === step);
    if (idx < CHECKOUT_STEPS.length - 1) {
      setStep(CHECKOUT_STEPS[idx + 1].id);
    }
    return true;
  }, [step, validateStep]);

  const goBack = useCallback(() => {
    setErrors({});
    const idx = CHECKOUT_STEPS.findIndex((s) => s.id === step);
    if (idx > 0) setStep(CHECKOUT_STEPS[idx - 1].id);
  }, [step]);

  const goToStep = useCallback((target: CheckoutStep) => {
    setErrors({});
    setStep(target);
  }, []);

  const value = useMemo(
    () => ({
      step,
      stepIndex,
      steps: CHECKOUT_STEPS,
      customer,
      address,
      shippingMethod,
      paymentMethod,
      shippingQuotes,
      totals,
      errors,
      setCustomer: (data: Partial<CustomerForm>) =>
        setCustomerState((prev) => ({ ...prev, ...data })),
      setAddress: (data: Partial<AddressForm>) =>
        setAddressState((prev) => ({ ...prev, ...data })),
      setShippingMethod: setShippingMethodState,
      setPaymentMethod: setPaymentMethodState,
      goNext,
      goBack,
      goToStep,
      validateStep,
      clearErrors: () => setErrors({}),
    }),
    [
      step,
      stepIndex,
      customer,
      address,
      shippingMethod,
      paymentMethod,
      shippingQuotes,
      totals,
      errors,
      goNext,
      goBack,
      goToStep,
      validateStep,
    ],
  );

  return (
    <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout must be used within CheckoutProvider");
  return ctx;
}

export function clearCheckoutDraft() {
  sessionStorage.removeItem(STORAGE_KEY);
}
