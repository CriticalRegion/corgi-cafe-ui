import { GltfModel, SceneStage } from "@/registry/backgrounds/scene-stage";
import type { Demo } from "@/registry/types";

// Boom Box by Microsoft, CC0, from the Khronos glTF sample assets (streamed from GitHub, 10 MB, so you see the loading state).
const BOOMBOX = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/BoomBox/glTF-Binary/BoomBox.glb";

export const demos: Demo[] = [
  {
    name: "Product hero",
    description: "Studio lighting, contact shadow and a framed 30° camera with no setup. Drag to turn it; zoom is off so the page still scrolls.",
    layout: "padded",
    render: () => (
      <div className="grid max-w-4xl items-center gap-8 md:grid-cols-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Sample product</p>
          <h3 className="mt-2 font-display text-3xl">Fieldcast Boom Box</h3>
          <p className="mt-2 text-muted-foreground">Twelve hours from one charge, a glowing VU panel and a handle that folds flat. Turn it to see the speaker grilles.</p>
        </div>
        <SceneStage label="Boom box with a glowing front panel, three-quarter view" className="rounded-xl bg-muted">
          <GltfModel src={BOOMBOX} />
        </SceneStage>
      </div>
    ),
  },
  {
    name: "Turntable",
    description: "autoRotate for a launch hero. It stops under reduced motion and when scrolled off-screen.",
    render: () => (
      <SceneStage label="Boom box turning slowly" autoRotate orbit={false} className="w-96 rounded-xl border border-border bg-card">
        <GltfModel src={BOOMBOX} />
      </SceneStage>
    ),
  },
];
