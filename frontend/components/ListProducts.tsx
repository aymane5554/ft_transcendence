"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CirclePile,
  LayersPlus,
  PackageSearch,
  XCircle,
} from "lucide-react";

type ListedProduct = {
  id: string;
  name?: string | null;
  form?: string | null;
  dosage?: string | null;
  category?: string | null;
  ppm_price?: number | string | null;
  quantity?: number | null;
  in_stock?: boolean | null;
  verified?: boolean | null;
};

type ListedProductsResponse = {
  totalpages?: number;
  data?: ListedProduct[];
};

export default function ListProducts({ pharmacyId }: { pharmacyId: string }) {
  const [products, setProducts] = useState<ListedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function fetchProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_DASHBOARD_API}/listed_products/public_Table_Product/${encodeURIComponent(pharmacyId)}`,
          { credentials: "include" },
        );
        const payload = (await response.json()) as ListedProductsResponse;

        if (!response.ok) {
          throw new Error("Unable to load the pharmacy products.");
        }

        if (isCurrent) {
          setProducts(Array.isArray(payload.data) ? payload.data : []);
        }
      } catch (fetchError) {
        if (isCurrent) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Unable to load the pharmacy products.",
          );
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    fetchProducts();

    return () => {
      isCurrent = false;
    };
  }, [pharmacyId]);

  return (
    <section className="custom-border mt-8 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-3 border-b border-(--borders) pb-5">
        <PackageSearch size={21} className="text-(--primary)" />
        <div>
          <h2 className="text-xl font-semibold text-(--tertiary)">
            Listed products
          </h2>
          <p className="mt-1 text-sm text-(--text-caption)">
            Products currently listed by this pharmacy.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-lg border border-(--borders) bg-slate-50"
            />
          ))}
        </div>
      ) : error ? (
        <p className="mt-5 text-sm text-red-700">{error}</p>
      ) : products.length === 0 ? (
        <p className="mt-5 text-sm text-(--text-caption)">
          No products are listed yet.
        </p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {products.map((product) => (
            <article
              key={product.id}
              className="rounded-lg border border-(--borders) p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-(--tertiary)">
                  {product.name || "Unnamed product"}
                </h3>
                {product.in_stock ? (
                  <LayersPlus
                    size={18}
                    className="shrink-0 text-emerald-700"
                    aria-label="In stock"
                  />
                ) : (
                  <XCircle
                    size={18}
                    className="shrink-0 text-slate-400"
                    aria-label="Out of stock"
                  />
                )}
              </div>
              <p className="mt-1 text-sm text-(--text-secondary)">
                {[product.form, product.dosage, product.category]
                  .filter(Boolean)
                  .join(" · ") || "Product details unavailable"}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--text-caption)">
                <span>Quantity: {product.quantity ?? 0}</span>
                {product.ppm_price != null && (
                  <span>Price: {product.ppm_price} DH</span>
                )}
                {product.verified && <span>Verified</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
