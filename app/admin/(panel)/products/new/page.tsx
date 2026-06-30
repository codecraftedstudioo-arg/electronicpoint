import { AdminPageHeader } from "@/components/admin/AdminUI";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <AdminPageHeader title="Nuevo producto" />
      <ProductForm />
    </div>
  );
}
