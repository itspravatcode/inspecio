// reportHelpers.ts
import { InspectionItem } from "../../../../types/inspection";

export type CombinedInspectionItem = {
  initialItemName: string;
  initialCondition: string;
  initialDescription: string;
  initialRemark: string;
  initialPhoto: string;
  finalItemName: string;
  finalCondition: string;
  finalDescription: string;
  finalRemark: string;
  finalPhoto: string;
  finalRemarks: string; // Computed remarks based on condition changes
};

export const getCombinedData = (
  initialItems: InspectionItem[],
  finalItems: InspectionItem[]
): CombinedInspectionItem[] => {
  // Map of condition transitions to computed remarks
  const conditionMap: Record<string, string> = {
    "Good-Bad": "Deteriorated",
    "Good-Fair": "Worn",
    "Good-Good": "Maintained",
    "Fair-Bad": "Degraded",
    "Fair-Good": "Improved",
    "Fair-Fair": "Unchanged",
    "Bad-Fair": "Restored",
    "Bad-Good": "Repaired",
    "Bad-Bad": "Neglected",
  };

  const initialCondition = initialItems.map((item) => item.condition);
  const finalCondition = finalItems.map((item) => item.condition);
  const comparisonArray = initialCondition.map((initial, index) => {
    const final = finalCondition[index];
    return initial && final
      ? conditionMap[`${initial}-${final}`] || "Unknown Transition"
      : "Check Hasn't Been Made";
  });

  const maxLength = Math.max(initialItems.length, finalItems.length);

  return Array.from({ length: maxLength }).map((_, i) => {
    const initialItem = initialItems[i] || {} as InspectionItem;
    const finalItem = finalItems[i] || {} as InspectionItem;
    return {
      initialItemName: initialItem.itemName || "",
      initialCondition: initialItem.condition || "",
      initialDescription: initialItem.description || "",
      initialRemark: initialItem.remark || "",
      initialPhoto: initialItem.photo || "",
      finalItemName: finalItem.itemName || "",
      finalCondition: finalItem.condition || "",
      finalDescription: finalItem.description || "",
      finalRemark: finalItem.remark || "",
      finalPhoto: finalItem.photo || "",
      finalRemarks: comparisonArray[i] || "",
    };
  });
};
