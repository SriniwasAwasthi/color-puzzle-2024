import { computeBestHint } from "../game/aiHeuristic";
import { Grid, PortalPair } from "../game/logic";

self.onmessage = (e: MessageEvent<{ requestId: number; grid: Grid; portals: PortalPair[] }>) => {
  const { requestId, grid, portals } = e.data;
  const hint = computeBestHint(grid, portals);
  self.postMessage({ requestId, hint });
};
