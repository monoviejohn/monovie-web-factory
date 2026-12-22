import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { homeSchema } from "@/lib/schema";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />
      <section className="container flex flex-col items-start gap-4 py-16 md:py-20">
        <h1 className="font-display max-w-xl text-4xl font-semibold leading-tight md:text-5xl">
          Small-batch pieces, made to be used.
        </h1>
        <p className="max-w-md text-muted-foreground">
          Everything here is made by hand in limited runs. Once a piece sells
          out, it&apos;s gone until the next batch.
        </p>
      </section>

      <section className="container pb-20">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
      <FaqSection />
    </main>
  );
}
