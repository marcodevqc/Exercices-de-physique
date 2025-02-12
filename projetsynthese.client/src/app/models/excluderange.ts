import { Variable } from "./variable";

export interface ExcludeRange {
  id?: number;
  start: number;
  end: number;
  variableId?: number;
  variable?: Variable;
}
