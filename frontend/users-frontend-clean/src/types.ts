export interface User {
  id: number;
  name: string;
  phone: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserFormData {
  name: string;
  phone: string;
}
