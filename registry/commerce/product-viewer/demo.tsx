import { ProductViewer } from "@/registry/commerce/product-viewer";
import type { Demo } from "@/registry/types";

// Boom Box by Microsoft, CC0, from the Khronos glTF sample assets (streamed from GitHub).
const BOOMBOX = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BoomBox/glTF-Binary/BoomBox.glb";

export const demos: Demo[] = [
  {
    name: "Product page",
    description: "Drag to turn. On a phone with AR, 'View in your space' places it in the room. Zoom is off so the page scrolls.",
    layout: "padded",
    render: () => (
      <div className="grid max-w-4xl items-center gap-8 md:grid-cols-2">
        <ProductViewer src={BOOMBOX} alt="Fieldcast Boom Box, a retro portable speaker with a glowing front panel" cameraOrbit="25deg 80deg 105%" />
        <div>
          <h3 className="font-display text-3xl">Fieldcast Boom Box</h3>
          <p className="mt-1 font-mono text-lg tabular-nums">£149.00</p>
          <p className="mt-3 text-muted-foreground">Twelve hours from one charge and a handle that folds flat. Free delivery to the UK in 2 to 3 working days.</p>
        </div>
      </div>
    ),
  },
  { name: "Turntable, no AR", render: () => <ProductViewer src={BOOMBOX} alt="Boom box turning slowly" ar={false} autoRotate className="w-80" /> },
];
