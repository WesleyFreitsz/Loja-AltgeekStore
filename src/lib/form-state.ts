export interface FormState {
  message?: string;
  success?: string;
  fields?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
}
