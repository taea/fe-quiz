import { CATEGORY_LABEL, type Category } from "@/lib/types";

export const CATEGORY_STYLE: Record<Category, { chip: string; bar: string; text: string }> = {
  technology: { chip: "bg-tech-soft text-tech", bar: "bg-tech", text: "text-tech" },
  management: { chip: "bg-mgmt-soft text-mgmt", bar: "bg-mgmt", text: "text-mgmt" },
  strategy: { chip: "bg-strat-soft text-strat", bar: "bg-strat", text: "text-strat" },
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${CATEGORY_STYLE[category].chip}`}
    >
      {CATEGORY_LABEL[category]}
    </span>
  );
}
