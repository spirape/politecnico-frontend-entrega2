import { Suspense } from "react";
import { PanelAutogestion } from "@/features/autogestion/view/PanelAutogestion";

export default function Panel() {
  return <Suspense fallback={null}><PanelAutogestion /></Suspense>;
}
