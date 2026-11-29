import { FlowerIcon } from "@/components/FlowerIcon";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";
import type { DecorKind, OrnamentKind } from "@/lib/types";

const ORNAMENT_KINDS: readonly string[] = ["ball", "star", "gift", "candy", "bell"];

export function isOrnament(kind: DecorKind): kind is OrnamentKind {
  return ORNAMENT_KINDS.includes(kind);
}

type DecorIconProps = {
  kind: DecorKind;
  color: string;
  accent: string;
  size?: number;
};

/** Renders a vase flower or a tree ornament depending on the item kind. */
export function DecorIcon({ kind, color, accent, size }: DecorIconProps) {
  if (isOrnament(kind)) {
    return <OrnamentIcon kind={kind} gold={accent} size={size} />;
  }
  return <FlowerIcon kind={kind} color={color} accent={accent} size={size} />;
}
