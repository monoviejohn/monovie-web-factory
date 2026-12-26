import { JsonLd } from "@/components/json-ld";
import { pageSchema } from "@/lib/schema";
import { notFound } from "next/navigation";
import { getProduct, formatPrice, products } from "@/lib/products";
import { AddToCartButton } from "@/components/add-to-cart-button";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <main className="container grid gap-10 py-16 md:grid-cols-2">
      <JsonLd data={pageSchema({ path: `/product/${product.slug}`, name: product.name, description: product.description })} />
      <div className="aspect-square rounded-lg bg-secondary" />
      <div>
        <span className="text-xs uppercase tracking-wide text-muted-foreground">
          {product.category}
        </span>
        <h1 className="font-display mt-1 text-3xl font-semibold">{product.name}</h1>
        <p className="mt-4 text-lg">{formatPrice(product.price, product.currency)}</p>
        <p className="mt-6 max-w-md text-muted-foreground">{product.description}</p>
        <div className="mt-8">
          <AddToCartButton slug={product.slug} inStock={product.inStock} />
        </div>
      </div>
    </main>
  );
}
