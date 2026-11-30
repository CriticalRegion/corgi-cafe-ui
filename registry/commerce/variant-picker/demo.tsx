import { useState } from "react";
import { Button } from "@/registry/actions/button";
import { VariantPicker, type ProductOption, type ProductVariant, type Selection } from "@/registry/commerce/variant-picker";
import type { Demo } from "@/registry/types";

const options: ProductOption[] = [
  {
    name: "Colour",
    // Swatch colours are catalogue data, not theme tokens: they must look the same in every theme.
    values: [
      // unslop-allow: color-literal product swatch colour (catalogue data)
      { value: "Oat", swatch: "#e4d9c6" },
      // unslop-allow: color-literal product swatch colour (catalogue data)
      { value: "Terracotta", swatch: "#b5532f" },
      // unslop-allow: color-literal product swatch colour (catalogue data)
      { value: "Moss", swatch: "#5f6b3a" },
      // unslop-allow: color-literal product swatch colour (catalogue data)
      { value: "Ink", swatch: "#22262b" },
    ],
  },
  { name: "Size", values: ["XS", "S", "M", "L", "XL"].map((value) => ({ value })) },
];

// Stock table: Moss is sold out everywhere; Ink only in M and L; Terracotta XL sold out.
const stock: Record<string, Record<string, number>> = {
  Oat: { XS: 4, S: 12, M: 9, L: 2, XL: 6 },
  Terracotta: { XS: 3, S: 8, M: 5, L: 7, XL: 0 },
  Moss: { XS: 0, S: 0, M: 0, L: 0, XL: 0 },
  Ink: { XS: 0, S: 0, M: 1, L: 4, XL: 0 },
};
const variants: ProductVariant[] = Object.entries(stock).flatMap(([colour, sizes]) =>
  Object.entries(sizes).map(([size, n]) => ({ id: `${colour}-${size}`, options: { Colour: colour, Size: size }, available: n > 0, stock: n })),
);

function Pdp({ initial }: { initial: Selection }) {
  const [sel, setSel] = useState<Selection>(initial);
  const variant = variants.find((v) => v.options.Colour === sel.Colour && v.options.Size === sel.Size);
  return (
    <div className="w-full max-w-sm">
      <p className="text-sm text-muted-foreground">Kiln &amp; Thread</p>
      <h3 className="font-display text-2xl font-semibold">Wren linen apron</h3>
      <p className="mt-1 text-lg">£48</p>
      <VariantPicker
        className="mt-6"
        options={options}
        variants={variants}
        value={sel}
        onChange={(s) => setSel(s)}
        optionAside={{ Size: <a href="#/" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Size guide</a> }}
      />
      <Button size="lg" className="mt-6 w-full" disabled={!variant}>
        {!sel.Size ? "Choose a size" : variant ? "Add to bag · £48" : "Sold out"}
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Colour and size",
    description: "Moss is sold out in every size. Pick Ink: XS, S and XL strike through and the chosen size clears. Oat L shows a low-stock note.",
    render: () => <Pdp initial={{ Colour: "Oat", Size: "L" }} />,
  },
  {
    name: "Nothing chosen",
    description: "The CTA asks for the missing option instead of failing on click.",
    render: () => <Pdp initial={{ Colour: "Ink" }} />,
  },
];
