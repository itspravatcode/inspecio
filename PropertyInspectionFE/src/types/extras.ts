export interface TableItem {
    initialItemName: string;
    initialCondition: string;
    initialDescription: string;
    initialRemark: string;
    initialPhoto?: string | null; // Allow null or undefined
    finalItemName: string;
    finalCondition: string;
    finalDescription: string;
    finalRemark: string;
    finalPhoto?: string | null;
    finalRemarks: string;
  }

export interface MyDocumentProps {
  tableData: TableItem[];
  inspectorName: string;
  inspectorEmail: string;
  typeOfCheck: string;
  placesToBeChecked: string;
  acceptedDate: string | null;
  initialInspectionDate: string | null;
  finalInspectionDate: string | null;
  paymentAmount: number;
  paymentDate: string;
  paymentMethod: string;
}


