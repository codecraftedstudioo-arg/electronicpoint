import { AdminPageHeader } from "@/components/admin/AdminUI";
import { ProductForm } from "@/components/admin/ProductForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  return (
    <div>
      <AdminPageHeader title="Editar producto" />
      <ProductForm productId={id} />
    </div>
  );
}
