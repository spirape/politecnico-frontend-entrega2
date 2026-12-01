import type { RefObject } from "react";
import type { ActivacionViewModel } from "../viewmodel/useActivacionViewModel";

export type PropsPaso = { vm: ActivacionViewModel; tituloRef: RefObject<HTMLHeadingElement | null> };
