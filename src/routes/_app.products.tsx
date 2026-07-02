import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { Package, Plus, Pencil, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/products")({
  component: ProductsPage,
});

type Product = {
  name: string;
  sku: string;
  price: number;
  stock: number;
  sold: number;
  trend: string;
};

const INITIAL_PRODUCTS: Product[] = [
  { name: "Studio Suite Pro", sku: "STD-PRO-01", price: 2150, stock: 142, sold: 482, trend: "+18%" },
  { name: "Team License", sku: "TEAM-LIC", price: 480, stock: 0, sold: 1284, trend: "+12%" },
  { name: "Starter Pack", sku: "STR-001", price: 129, stock: 980, sold: 3420, trend: "+4%" },
  { name: "Enterprise Add-on", sku: "ENT-ADD", price: 3840, stock: 24, sold: 96, trend: "+22%" },
  { name: "Cloud Storage 1TB", sku: "CLD-1T", price: 49, stock: 5320, sold: 8240, trend: "+8%" },
  { name: "Onboarding Service", sku: "SVC-ONB", price: 890, stock: 12, sold: 210, trend: "-3%" },
];

const emptyForm = { name: "", sku: "", price: "", stock: "" };

function ProductModal({
  mode,
  initial,
  onSave,
  onClose,
}: {
  mode: "add" | "edit";
  initial?: Partial<Product>;
  onSave: (p: { name: string; sku: string; price: string; stock: string }) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    sku: initial?.sku ?? "",
    price: initial?.price?.toString() ?? "",
    stock: initial?.stock?.toString() ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.sku.trim()) e.sku = "SKU is required";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0)
      e.price = "Enter a valid price";
    if (form.stock && (isNaN(Number(form.stock)) || Number(form.stock) < 0))
      e.stock = "Enter a valid stock count";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-card rounded-2xl border border-border shadow-card w-full max-w-md animate-float-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center">
              <Package className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-sm">
                {mode === "add" ? "New Product" : "Edit Product"}
              </h2>
              <p className="text-xs text-muted-foreground">Fill in the product details below</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 grid place-items-center rounded-lg hover:bg-muted transition-base"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="px-6 py-5 space-y-4">
          {[
            { key: "name", label: "Product name", placeholder: "e.g. Premium License Pack", type: "text" },
            { key: "sku", label: "SKU", placeholder: "e.g. PRE-LIC-01", type: "text" },
            { key: "price", label: "Price (USD)", placeholder: "e.g. 299", type: "number" },
            { key: "stock", label: "Stock count", placeholder: "e.g. 500 (leave blank for unlimited)", type: "number" },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                {label}
              </label>
              <input
                type={type}
                min={type === "number" ? "0" : undefined}
                value={form[key as keyof typeof form]}
                onChange={(e) => {
                  setForm((f) => ({ ...f, [key]: e.target.value }));
                  if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
                }}
                placeholder={placeholder}
                className={`w-full h-10 px-3 rounded-lg bg-muted/50 border focus:bg-card focus:border-ring outline-none text-sm transition-base ${
                  errors[key] ? "border-destructive" : "border-transparent"
                }`}
              />
              {errors[key] && (
                <p className="mt-1 text-xs text-destructive">{errors[key]}</p>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base"
          >
            {mode === "add" ? "Add Product" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [modal, setModal] = useState<null | { mode: "add" } | { mode: "edit"; index: number }>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const handleAdd = (form: { name: string; sku: string; price: string; stock: string }) => {
    const p: Product = {
      name: form.name,
      sku: form.sku,
      price: parseFloat(form.price),
      stock: form.stock ? parseInt(form.stock) : 0,
      sold: 0,
      trend: "+0%",
    };
    setProducts((prev) => [p, ...prev]);
    setModal(null);
    toast.success("Product added", { description: `${p.name} has been added to your catalog.` });
  };

  const handleEdit = (index: number, form: { name: string; sku: string; price: string; stock: string }) => {
    setProducts((prev) =>
      prev.map((p, i) =>
        i === index
          ? { ...p, name: form.name, sku: form.sku, price: parseFloat(form.price), stock: parseInt(form.stock) || 0 }
          : p,
      ),
    );
    setModal(null);
    toast.success("Product updated", { description: `${form.name} has been saved.` });
  };

  const handleDelete = (index: number) => {
    const name = products[index].name;
    setProducts((prev) => prev.filter((_, i) => i !== index));
    setConfirmDelete(null);
    toast.success("Product removed", { description: `${name} was deleted from your catalog.` });
  };

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your catalog and inventory."
        actions={
          <button
            onClick={() => setModal({ mode: "add" })}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-primary text-primary-foreground text-sm font-semibold shadow-glow hover:opacity-95 transition-base"
          >
            <Plus className="h-4 w-4" /> New Product
          </button>
        }
      />

      {products.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
          <Package className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="font-medium text-muted-foreground">No products yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Click "New Product" to add your first one.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {products.map((p, i) => (
          <PanelCard key={`${p.sku}-${i}`} className="animate-float-up group">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-xl bg-gradient-primary text-primary-foreground grid place-items-center shadow-soft shrink-0">
                <Package className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{p.name}</div>
                <div className="text-[11px] font-mono text-muted-foreground">{p.sku}</div>
                <div className="mt-1 text-lg font-bold tabular-nums">${p.price.toLocaleString()}</div>
              </div>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                  p.trend.startsWith("+")
                    ? "bg-success/10 text-success"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {p.trend}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-border">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Stock</div>
                <div className={`font-bold tabular-nums ${p.stock === 0 ? "text-destructive" : ""}`}>
                  {p.stock === 0 ? "Out of stock" : p.stock.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Sold</div>
                <div className="font-bold tabular-nums">{p.sold.toLocaleString()}</div>
              </div>
            </div>

            {/* Action buttons — visible on hover */}
            <div className="flex gap-2 mt-3 pt-3 border-t border-border">
              <button
                onClick={() => setModal({ mode: "edit", index: i })}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-border bg-card text-xs font-medium hover:bg-muted transition-base"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                onClick={() => setConfirmDelete(i)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-destructive/30 bg-destructive/5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-base"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </PanelCard>
        ))}
      </div>

      {/* Add / Edit modal */}
      {modal?.mode === "add" && (
        <ProductModal
          mode="add"
          onSave={handleAdd}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.mode === "edit" && (
        <ProductModal
          mode="edit"
          initial={products[modal.index]}
          onSave={(form) => handleEdit(modal.index, form)}
          onClose={() => setModal(null)}
        />
      )}

      {/* Delete confirmation */}
      {confirmDelete !== null && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setConfirmDelete(null)}
        >
          <div className="bg-card rounded-2xl border border-border shadow-card w-full max-w-sm p-6 animate-float-up">
            <h2 className="font-semibold">Delete product?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{products[confirmDelete]?.name}</span> will be
              permanently removed from your catalog. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setConfirmDelete(null)}
                className="h-10 px-4 rounded-xl border border-border bg-card text-sm font-medium hover:bg-muted transition-base"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="h-10 px-4 rounded-xl bg-destructive text-destructive-foreground text-sm font-semibold hover:opacity-90 transition-base"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
