// Global search: case-insensitive match against the values of a record (not its field names)

const valuesOf = (value) => {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap(valuesOf);
  if (typeof value === "object") return Object.values(value).flatMap(valuesOf);
  return [String(value)];
};

export const matchesSearch = (record, term) => {
  const query = term?.trim().toLowerCase();
  if (!query) return true;
  return valuesOf(record).some((value) => value.toLowerCase().includes(query));
};
