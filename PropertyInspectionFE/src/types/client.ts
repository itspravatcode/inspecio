export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  joiningDate: string;
  photo: string;
  // In a real backend, a client's jobs are managed separately (via JobRequest.clientId)
  // password is not typically part of the public interface.
}

export interface ClientsContextType {
  clients: Client[] | undefined;
  clientError: unknown;
  isLoading: boolean;
}
