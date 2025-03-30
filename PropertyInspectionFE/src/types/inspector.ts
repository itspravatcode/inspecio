export interface Inspector {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  joiningDate: string;
  employeeNo: string;
  completedJobs: number;
  photo:string
  // Again, password would typically be excluded from the public data model.
}

export interface InspectorsContextType {
  inspectors: Inspector[] | undefined;
  inspectorError: unknown;
  isLoading: boolean;
}
