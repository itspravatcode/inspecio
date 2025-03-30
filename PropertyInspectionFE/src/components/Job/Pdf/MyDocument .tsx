import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";

import { MyDocumentProps,TableItem } from "../../../types/extras";

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 12,
  },
  header: {
    fontSize: 16,
    marginBottom: 10,
  },
  section: {
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 5,
  },
  label: {
    width: "40%",
    fontWeight: "bold",
  },
  value: {
    width: "60%",
  },
  tableContainer: {
    transform: "scale(1)",
    transformOrigin: "top left",
  },
  tableHeader: {
    flexDirection: "row",
    borderBottom: "1pt solid #ccc",
    backgroundColor: "#eee",
    padding: 5,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1pt solid #ccc",
    padding: 5,
  },
  tableCell: {
    flex: 1,
    paddingHorizontal: 3,
    fontSize: 8,
  },
  tableImage: {
    width: 30,
    height: 30,
    objectFit: "contain",
  },
});
const isValidImageUrl = (url: string): boolean => {
  const validExtensions = [".jpg", ".jpeg", ".png", ".gif"];
  return validExtensions.some((ext) => url.toLowerCase().endsWith(ext));
};

const MyDocument: React.FC<MyDocumentProps> = ({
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
}) => (
  <Document>
    <Page style={styles.page}>
      {/* Header */}
      <View style={styles.section}>
        <Text style={styles.header}>Inspection Report</Text>
      </View>

      {/* Inspection Information */}
      <View style={styles.section}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Inspector Name:</Text>
          <Text style={styles.value}>{inspectorName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Inspector Email:</Text>
          <Text style={styles.value}>{inspectorEmail}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Type of Check:</Text>
          <Text style={styles.value}>{typeOfCheck}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Places to be Checked:</Text>
          <Text style={styles.value}>{placesToBeChecked}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Accepted Date:</Text>
          <Text style={styles.value}>{acceptedDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Initial Inspection Date:</Text>
          <Text style={styles.value}>{initialInspectionDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Final Inspection Date:</Text>
          <Text style={styles.value}>{finalInspectionDate}</Text>
        </View>
      </View>

      {/* Payment Details */}
      <View style={styles.section}>
        <Text style={styles.header}>Payment Details</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Payment Amount:</Text>
          <Text style={styles.value}>{paymentAmount}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Payment Date:</Text>
          <Text style={styles.value}>{paymentDate}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Payment Method:</Text>
          <Text style={styles.value}>{paymentMethod}</Text>
        </View>
      </View>

      {/* Inspection Items Table */}
      <View style={[styles.section, styles.tableContainer]}>
        <Text style={styles.header}>Inspection Items</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.tableCell}>Initial Item Name</Text>
          <Text style={styles.tableCell}>Initial Condition</Text>
          <Text style={styles.tableCell}>Initial Description</Text>
          <Text style={styles.tableCell}>Initial Remark</Text>
          <Text style={styles.tableCell}>Initial Photo</Text>
          <Text style={styles.tableCell}>Final Item Name</Text>
          <Text style={styles.tableCell}>Final Condition</Text>
          <Text style={styles.tableCell}>Final Description</Text>
          <Text style={styles.tableCell}>Final Remark</Text>
          <Text style={styles.tableCell}>Final Photo</Text>
          <Text style={styles.tableCell}>Final Remarks</Text>
        </View>
        {tableData.map((item: TableItem, index: number) => (
          <View key={index} style={styles.tableRow}>
            <Text style={styles.tableCell}>{item.initialItemName}</Text>
            <Text style={styles.tableCell}>{item.initialCondition}</Text>
            <Text style={styles.tableCell}>{item.initialDescription}</Text>
            <Text style={styles.tableCell}>{item.initialRemark}</Text>
            <View style={styles.tableCell}>
              {item.initialPhoto && isValidImageUrl(item.initialPhoto) ? (
                <Image style={styles.tableImage} src={item.initialPhoto} />
              ) : (
                <Text>No image available</Text>
              )}
            </View>

            <Text style={styles.tableCell}>{item.finalItemName}</Text>
            <Text style={styles.tableCell}>{item.finalCondition}</Text>
            <Text style={styles.tableCell}>{item.finalDescription}</Text>
            <Text style={styles.tableCell}>{item.finalRemark}</Text>
            <View style={styles.tableCell}>
              {item.finalPhoto && isValidImageUrl(item.finalPhoto) ? (
                <Image style={styles.tableImage} src={item.finalPhoto} />
              ) : (
                <Text>No image available</Text>
              )}
            </View>

            <Text style={styles.tableCell}>{item.finalRemarks}</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);

export default MyDocument;
