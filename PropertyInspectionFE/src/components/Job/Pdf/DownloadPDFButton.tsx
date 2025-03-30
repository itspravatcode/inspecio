// DownloadPDFButton.js
import { PDFDownloadLink } from "@react-pdf/renderer";
import MyDocument from "./MyDocument "
import { MyDocumentProps} from "../../../types/extras";

const DownloadPDFButton: React.FC<MyDocumentProps>  = ({
  tableData,
  inspectorName,
  inspectorEmail,
  typeOfCheck,
  placesToBeChecked,
  acceptedDate,
  initialInspectionDate,
  finalInspectionDate,
  paymentAmount,
  paymentDate,
  paymentMethod,
}) => {
  return (
    <div>
      <PDFDownloadLink
        document={
          <MyDocument
            tableData={tableData}
            inspectorName={inspectorName}
            inspectorEmail={inspectorEmail}
            typeOfCheck={typeOfCheck}
            placesToBeChecked={placesToBeChecked}
            acceptedDate={acceptedDate}
            initialInspectionDate={initialInspectionDate}
            finalInspectionDate={finalInspectionDate}
            paymentAmount={paymentAmount}
            paymentDate={paymentDate}
            paymentMethod={paymentMethod}
          />
        }
        fileName="inspection_report.pdf"
        style={{
          textDecoration: "none",
          padding: "10px 20px",
          color: "#fff",
          backgroundColor: "#007BFF",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        {({ loading }) => (loading ? "Loading document..." : "Download PDF")}
      </PDFDownloadLink>
    </div>
  );
};

export default DownloadPDFButton;
