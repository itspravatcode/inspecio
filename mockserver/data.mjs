export const clients = [
  {
    id: 1,
    name: "Michael Anderson",
    email: "michael.anderson@example.com",
    phone: "789-654-1230",
    address: "101 Client Rd, Metropolis",
    joiningDate: "2023-06-10",
    photo: "https://res.cloudinary.com/dwi3974rx/image/upload/v1742976187/cld-sample.jpg",
    password: "clientpass",
  },
  {
    id: 2,
    name: "Sophia Martinez",
    email: "sophia.martinez@example.com",
    phone: "333-222-1111",
    address: "202 Client Ln, Metropolis",
    joiningDate: "2023-05-15",
    photo: "https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/man-portrait.jpg",
    password: "clientpass2",
  },
  {
    id: 3,
    name: "Daniel Wilson",
    email: "daniel.wilson@example.com",
    phone: "444-555-6666",
    address: "303 Business Ave, Gotham",
    joiningDate: "2023-07-01",
    photo: "https://picsum.photos/seed/client3/200/200",
    password: "clientpass3",
  },
  {
    id: 4,
    name: "Emily Johnson",
    email: "emily.johnson@example.com",
    phone: "777-888-9999",
    address: "404 Regulation St, Star City",
    joiningDate: "2023-09-10",
    photo: "https://picsum.photos/seed/client4/200/200",
    password: "clientpass4",
  },
  {
    id: 5,
    name: "Christopher Lee",
    email: "christopher.lee@example.com",
    phone: "222-333-4444",
    address: "505 Compliance Rd, National City",
    joiningDate: "2023-08-25",
    photo: "https://picsum.photos/seed/client5/200/200",
    password: "clientpass5",
  },
];

export const inspectors = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@example.com",
    phone: "123-456-7890",
    address: "123 Inspector St, Metropolis",
    employeeNo: "EMP001",
    joiningDate: "2023-01-15",
    completedJobs: 15,
    password: "password123",
    photo: "https://res.cloudinary.com/dwi3974rx/image/upload/v1742976184/samples/smile.jpg",
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob.smith@example.com",
    phone: "987-654-3210",
    address: "456 Audit Ave, Gotham",
    employeeNo: "EMP002",
    joiningDate: "2022-11-20",
    completedJobs: 22,
    password: "securePass456",
    photo: "https://picsum.photos/seed/client11/200/200",
  },
  {
    id: 3,
    name: "Charlie Davis",
    email: "charlie.d@example.com",
    phone: "555-123-4567",
    address: "789 Compliance Rd, Star City",
    employeeNo: "EMP003",
    joiningDate: "2021-06-10",
    completedJobs: 35,
    password: "charlieInsp789",
    photo: "https://picsum.photos/seed/client12/200/200",
  },
  {
    id: 4,
    name: "Diana Roberts",
    email: "diana.roberts@example.com",
    phone: "321-654-0987",
    address: "159 Safety Ln, Central City",
    employeeNo: "EMP004",
    joiningDate: "2020-09-05",
    completedJobs: 42,
    password: "dianaStrongPwd",
    photo: "https://picsum.photos/seed/client13/200/200",
  },
  {
    id: 5,
    name: "Edward Brown",
    email: "edward.b@example.com",
    phone: "111-222-3333",
    address: "753 Regulation St, Coast City",
    employeeNo: "EMP005",
    joiningDate: "2019-03-18",
    completedJobs: 50,
    password: "EdInspSecure99",
    photo: "https://picsum.photos/seed/client14/200/200",
  },
  {
    id: 6,
    name: "Fiona Green",
    email: "fiona.green@example.com",
    phone: "444-555-6666",
    address: "852 Compliance Blvd, National City",
    employeeNo: "EMP006",
    joiningDate: "2023-08-12",
    completedJobs: 10,
    password: "fionaPwd!2023",
    photo: "https://res.cloudinary.com/dwi3974rx/image/upload/v1742976178/samples/bike.jpg",
  },
];

export const jobs = [
  {
    id: 1,
    clientId: 1,
    inspectorId: 1,
    typeOfCheck: "basic",
    placesToBeChecked: "not mentioned",
    status: "ongoing",
    acceptedDate: "2023-08-01",
    initialInspectionDate: "2023-08-02",
    finalInspectionDate: "2023-11-20",
    jobLocation: {
      gps: "https://maps.google.com/?q=12.3456,78.9012",
      address: "456 Client Ave, Metropolis",
    },
    postedDate: "2023-07-31",
    payment: "received",
  },
  {
    id: 2,
    clientId: 1,
    inspectorId: 1,
    typeOfCheck: "premium",
    placesToBeChecked: ["Store", "Factory"],
    status: "completed",
    acceptedDate: "2023-07-20",
    initialInspectionDate: "2023-07-21",
    finalInspectionDate: "2023-07-22",
    jobLocation: {
      gps: "https://maps.google.com/?q=98.7654,32.1098",
      address: "789 Client Blvd, Metropolis",
    },
    postedDate: "2023-07-19",
    payment: "received",
  },
  {
    id: 3,
    clientId: 1,
    inspectorId: null,
    typeOfCheck: "standard",
    placesToBeChecked: "not mentioned",
    status: "on listing",
    acceptedDate: null,
    initialInspectionDate: null,
    finalInspectionDate: null,
    jobLocation: {
      gps: "https://maps.google.com/?q=45.6789,12.3456",
      address: "951 Business St, Gotham",
    },
    postedDate: "2023-08-05",
    payment: "received",
  },
  {
    id: 4,
    clientId: 1,
    inspectorId: 4,
    typeOfCheck: "basic",
    placesToBeChecked: "not mentioned",
    status: "ongoing",
    acceptedDate: "2024-01-10",
    initialInspectionDate: "2024-01-11",
    finalInspectionDate: null,
    jobLocation: {
      gps: "https://maps.google.com/?q=56.7890,23.4567",
      address: "753 Regulation Ln, Star City",
    },
    postedDate: "2024-01-09",
    payment: "received",
  },
  {
    id: 5,
    clientId: 5,
    inspectorId: 5,
    typeOfCheck: "premium",
    placesToBeChecked: ["Warehouse", "Factory"],
    status: "completed",
    acceptedDate: "2023-12-15",
    initialInspectionDate: "2023-12-16",
    finalInspectionDate: "2023-12-17",
    jobLocation: {
      gps: "https://maps.google.com/?q=67.8901,34.5678",
      address: "852 Compliance Rd, National City",
    },
    postedDate: "2023-12-14",
    payment: "received",
  },
  {
    id: 6,
    clientId: 1,
    inspectorId: null,
    typeOfCheck: "premium",
    placesToBeChecked: ["Warehouse", "Factory"],
    status: "on listing",
    acceptedDate: null,
    initialInspectionDate: null,
    finalInspectionDate: null,
    jobLocation: {
      gps: "https://maps.google.com/?q=67.8901,34.5678",
      address: "852 Compliance Rd, National City",
    },
    postedDate: "2023-12-14",
    payment: "received",
  },
  {
    id: 7,
    clientId: 2,
    inspectorId: 1,
    typeOfCheck: "premium",
    placesToBeChecked: ["Warehouse", "Factory"],
    status: "ongoing",
    acceptedDate: "2023-12-15",
    initialInspectionDate: null,
    finalInspectionDate: null,
    jobLocation: {
      gps: "https://maps.google.com/?q=67.8901,34.5678",
      address: "852 abc, avinue",
    },
    postedDate: "2023-12-14",
    payment: "received",
  },
];

export const payment = [
  { id: 1, jobId: 1, amount: 200, date: "2023-07-31", paymentMethod: "upi" },
  { id: 2, jobId: 2, amount: 500, date: "2023-07-19", paymentMethod: "upi" },
  { id: 3, jobId: 3, amount: 800, date: "2023-08-05", paymentMethod: "upi" },
  { id: 4, jobId: 4, amount: 2580, date: "2024-01-09", paymentMethod: "upi" },
  { id: 5, jobId: 5, amount: 500, date: "2023-12-14", paymentMethod: "upi" },
  { id: 6, jobId: 6, amount: 200, date: "2023-12-14", paymentMethod: "upi" },
];

export const jobImage = [
  { id: 1, jobId: 1, imageUrl: "https://picsum.photos/seed/job1/200/300" },
  { id: 2, jobId: 1, imageUrl: "https://picsum.photos/seed/job2/200/300" },
  { id: 3, jobId: 1, imageUrl: "https://picsum.photos/seed/job3/200/300" },
  { id: 4, jobId: 4, imageUrl: "https://picsum.photos/seed/job4/200/300" },
];

export const inspection = [
  { id: 1, jobId: 1, initialCheckStatus: "done", finalCheckStatus: "due" },
  { id: 2, jobId: 2, initialCheckStatus: "done", finalCheckStatus: "done" },
  { id: 3, jobId: 3, initialCheckStatus: null, finalCheckStatus: null },
  { id: 4, jobId: 4, initialCheckStatus: "done", finalCheckStatus: "due" },
  { id: 5, jobId: 5, initialCheckStatus: "done", finalCheckStatus: "done" },
  { id: 6, jobId: 6, initialCheckStatus: null, finalCheckStatus: null },
  { id: 7, jobId: 7, initialCheckStatus: "due", finalCheckStatus: "due" },
];

export const inspectionItems = [
  {
    id: 1,
    inspectionId: 1, // initial check for job 1
    checkType: "initialCheck", //can only be initial check or final check
    itemName: "sofa",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
  {
    id: 2,
    inspectionId: 1, // initial check for job 1
    checkType: "initialCheck",
    itemName: "kitchen sink",
    condition: "Fair",
    description: "Minor scratches observed",
    photo:"imaggeurl",
    remark: "Monitor condition",
  },
  {
    id: 3,
    inspectionId: 2, // final check for job 1
    checkType: "initialCheck",
    itemName: "kitchen furniture",
    condition: "Poor",
    description: "Damaged finish on multiple items",
    photo:"imaggeurl",
    remark: "Replace needed",
  },
  {
    id: 4,
    inspectionId: 1, // initial check for job 1
    checkType: "initialCheck", //can only be initial check or final check
    itemName: "sofa",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
  {
    id: 5,
    inspectionId: 1, // initial check for job 1
    checkType: "finalCheck", //can only be initial check or final check
    itemName: "table",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
  {
    id: 6,
    inspectionId: 1, // initial check for job 1
    checkType: "finalCheck", //can only be initial check or final check
    itemName: "furniture",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
  {
    id: 7,
    inspectionId: 1, // initial check for job 1
    checkType: "initialCheck", //can only be initial check or final check
    itemName: "sofa",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
  {
    id: 8,
    inspectionId: 1, // initial check for job 1
    checkType: "initialCheck", //can only be initial check or final check
    itemName: "sofa",
    condition: "Good", //can only be good fair and poor
    description: "Looks new and well-maintained",
    photo:"https://res.cloudinary.com/dwi3974rx/image/upload/v1742976185/samples/coffee.jpg",
    remark: "Approved",
  },
];


