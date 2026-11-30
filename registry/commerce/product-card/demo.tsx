import { useState } from "react";
import { ProductCard, ProductCardSkeleton } from "@/registry/commerce/product-card";
import type { Demo } from "@/registry/types";

// Demo photos from Unsplash (Unsplash licence). Swap for your own product shots.
const photo = (id: string, w = 640) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 1.25)}&q=70`;

// Glaze colours are product data from the catalogue, not theme colours, so they stay fixed in every theme.
const glazes = {
  // unslop-allow: color-literal product swatch colour (catalogue data)
  oat: { name: "Oat", color: "#e4d9c6" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  clay: { name: "Terracotta", color: "#b5532f" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  moss: { name: "Moss", color: "#5f6b3a" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  slate: { name: "Slate", color: "#6f7d86" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  ink: { name: "Ink", color: "#22262b" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  ochre: { name: "Ochre", color: "#c08a2e" },
  // unslop-allow: color-literal product swatch colour (catalogue data)
  plum: { name: "Plum", color: "#6b3f5c" },
};

function Grid() {
  const [added, setAdded] = useState<string | null>(null);
  return (
    <div className="w-full max-w-5xl">
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        <ProductCard
          title="Oda stoneware mug"
          subtitle="Hand-thrown in Bristol · 340 ml"
          href="#/"
          image={{ src: photo("1514228742587-6b1558fcca3d"), alt: "White stoneware mug on a pale table" }}
          hoverImage={{ src: photo("1610701596007-11502861dcfa"), alt: "" }}
          price={28}
          swatches={[glazes.oat, glazes.clay, glazes.moss, glazes.ink]}
          rating={{ value: 4.8, count: 214 }}
          badge="new"
          onQuickAdd={() => setAdded("Oda stoneware mug")}
        />
        <ProductCard
          title="Hollis bud vase, pair"
          subtitle="Matte glaze · 18 cm"
          href="#/"
          image={{ src: photo("1565193566173-7a0ee3dbe261"), alt: "Two tall grey vases with dried flowers" }}
          price={36}
          compareAt={48}
          swatches={[glazes.slate, glazes.oat]}
          onQuickAdd={() => setAdded("Hollis bud vase, pair")}
        />
        <ProductCard
          title="Tamsin side plates, set of 4"
          subtitle="Speckled stoneware"
          href="#/"
          image={{ src: photo("1578749556568-bc2c40e68b61"), alt: "Stack of pale blue speckled plates" }}
          price={54}
          badge="low-stock"
          swatches={[glazes.slate, glazes.oat, glazes.clay, glazes.moss, glazes.ink, glazes.ochre, glazes.plum]}
          rating={{ value: 4.6, count: 88 }}
          onQuickAdd={() => setAdded("Tamsin side plates, set of 4")}
        />
        <ProductCard
          title="Rhea moon jar"
          subtitle="One of one · 24 cm"
          href="#/"
          image={{ src: photo("1612196808214-b8e1d6145a8c"), alt: "Round white moon jar on a wooden stand" }}
          price={185}
          badge="sold-out"
          onQuickAdd={() => undefined}
        />
      </div>
      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {added ? `Added ${added} to your bag.` : "Hover a card to see the second photo and quick add."}
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Collection grid", description: "New, sale, low stock and sold out. Quick add sits above the stretched link.", layout: "padded", render: () => <Grid /> },
  {
    name: "Loading",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    ),
  },
  {
    name: "Single, USD",
    render: () => (
      <ProductCard
        className="w-64"
        title="Ember soy candle"
        subtitle="Cedar and smoked tea · 50 hours"
        href="#/"
        image={{ src: photo("1603006905003-be475563bc59"), alt: "Lit candle in a glass jar" }}
        price={34.5}
        currency="USD"
        locale="en-US"
        rating={{ value: 4.9, count: 1032 }}
      />
    ),
  },
];
