export type ParsedRequest = {
  method: string;
  path: string;
  headers: Record<string, string>;
};
