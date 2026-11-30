import { Button } from "@/registry/actions/button";
import { ProductReviews, RatingSummary, Stars, type Review } from "@/registry/commerce/product-reviews";
import type { Demo } from "@/registry/types";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=200&h=200&q=70`;

const reviews: Review[] = [
  {
    id: "r1",
    rating: 5,
    title: "Keeps tea hot far longer than my old mugs",
    body: "The walls are thick without the mug feeling heavy, and the handle fits three fingers. The Oat glaze has tiny iron speckles that look even better in person.",
    author: "Hannah W.",
    date: "2026-03-12",
    verified: true,
    variant: "Oat glaze",
    attributes: { Size: "Bigger than expected" },
    helpful: 24,
    photos: [{ src: photo("1514228742587-6b1558fcca3d"), alt: "Reviewer's Oat mug on a windowsill" }],
  },
  {
    id: "r2",
    rating: 4,
    title: "Lovely, but check the colour in daylight",
    body: "Terracotta reads more brown than the photos under kitchen lights. Still beautiful and survives the dishwasher fine after two months.",
    author: "Marcus O.",
    date: "2026-02-27",
    verified: true,
    variant: "Terracotta glaze",
    helpful: 11,
    reply: { author: "Kiln & Thread", body: "Thanks Marcus. We've reshot Terracotta under daylight so the listing matches what arrives." },
  },
  {
    id: "r3",
    rating: 5,
    title: "Bought four more as gifts",
    body: "Every one is slightly different, which is the point. Packed with paper, no plastic, and arrived in two days.",
    author: "Aisha K.",
    date: "2026-02-03",
    verified: true,
    variant: "Moss glaze",
    helpful: 7,
  },
  {
    id: "r4",
    rating: 2,
    title: "Mine arrived with a chip on the rim",
    body: "Customer service sent a replacement the same week and didn't ask for the broken one back, but it was disappointing for a gift.",
    author: "Leo F.",
    date: "2026-01-19",
    verified: false,
    helpful: 3,
  },
];

export const demos: Demo[] = [
  {
    name: "Summary and list",
    description: "Click a star row to filter; click again or Show all to clear. Helpful votes once per review.",
    layout: "padded",
    render: () => (
      <ProductReviews
        className="w-full max-w-5xl"
        reviews={reviews}
        distribution={[4, 3, 9, 41, 157]}
        action={
          <Button variant="outline" className="w-full">
            Write a review
          </Button>
        }
      />
    ),
  },
  {
    name: "Empty",
    layout: "padded",
    render: () => <ProductReviews className="w-full max-w-5xl" reviews={[]} action={<Button variant="outline">Write the first review</Button>} />,
  },
  {
    name: "Stars and summary alone",
    description: "Stars supports fractions; use it beside a product title.",
    render: () => (
      <div className="flex w-full max-w-xs flex-col gap-6">
        <p className="flex items-center gap-2 text-sm">
          <Stars value={4.6} /> <span className="font-medium">4.6</span>
          <a href="#/" className="text-muted-foreground underline underline-offset-4">
            214 reviews
          </a>
        </p>
        <RatingSummary distribution={[2, 1, 6, 38, 167]} />
      </div>
    ),
  },
];
