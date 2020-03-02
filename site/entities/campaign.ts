export interface Campaign {
  id: string; 
  name: string; 
  type: string; 
  collaborator: string;
  status: string;
  templateId: string;
  startDate: string;
  endDate: string;
  sent: number;
  total: number;
  createdDate: number;
}