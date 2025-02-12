import { Activite } from "./activite";
export interface Notification {
  id: number;
  message: string;
  activiteId: number;
  activite?: Activite;
  date?: Date;
  vu: boolean;
  lien: string;
}
