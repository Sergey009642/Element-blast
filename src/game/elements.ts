import { Flame, Droplet, Zap, Leaf } from "lucide-react";
import type { Element } from "./engine";

export const ELEMENT_META: Record<
  Element,
  { label: string; icon: typeof Flame; className: string; ability: string }
> = {
  fire: {
    label: "Fire",
    icon: Flame,
    className: "element-fire",
    ability: "Պայթյունավտանգ՝ կրկնակի միավորներ",
  },
  water: {
    label: "Water",
    icon: Droplet,
    className: "element-water",
    ability: "Մաքրում է ամբողջ գիծը",
  },
  electric: {
    label: "Electric",
    icon: Zap,
    className: "element-electric",
    ability: "Շղթայական ռեակցիա",
  },
  nature: {
    label: "Nature",
    icon: Leaf,
    className: "element-nature",
    ability: "Բացում է նոր տեղ",
  },
};
