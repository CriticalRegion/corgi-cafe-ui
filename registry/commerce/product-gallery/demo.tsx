import { ProductGallery, type GalleryImage } from "@/registry/commerce/product-gallery";
import type { Demo } from "@/registry/types";

// Demo photos from Unsplash (Unsplash licence). The close-up is an imgix focal-point crop.
const u = (id: string, extra = "") => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=1125&q=70${extra}`;
const t = (id: string, extra = "") => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&h=160&q=60${extra}`;

const mug = "1514228742587-6b1558fcca3d";
const set = "1610701596007-11502861dcfa";
const plates = "1578749556568-bc2c40e68b61";
const zoom = "&crop=focalpoint&fp-x=0.45&fp-y=0.55&fp-z=2.2";

const images: GalleryImage[] = [
  { src: u(mug), thumb: t(mug), alt: "Oda mug in Oat glaze, side view" },
  { src: u(mug, zoom), thumb: t(mug, zoom), alt: "Close-up of the speckled Oat glaze and handle" },
  { src: u(set), thumb: t(set), alt: "Oda mug stacked with matching cups and bowls" },
  { src: u(plates), thumb: t(plates), alt: "The Oda range on a kitchen shelf with Tamsin plates" },
];

export const demos: Demo[] = [
  {
    name: "Side thumbnails",
    description: "Focus the image and use Left/Right/Home/End. Thumbnails move under the image below lg.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <ProductGallery images={images} />
      </div>
    ),
  },
  {
    name: "Thumbnails below, square",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-md">
        <ProductGallery images={images} thumbs="below" aspect="1 / 1" defaultIndex={2} />
      </div>
    ),
  },
  {
    name: "Single and empty",
    description: "One image hides the controls; no images shows a placeholder.",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-xl grid-cols-2 gap-4">
        <ProductGallery images={images.slice(0, 1)} />
        <ProductGallery images={[]} />
      </div>
    ),
  },
];
