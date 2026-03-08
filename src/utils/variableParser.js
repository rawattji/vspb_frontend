const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
const VALID_VARIABLE_REGEX = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

export function parseVariables(text) {
  if (typeof text !== 'string' || text.length === 0) {
    return [];
  }
  const names = new Set();
  let match;
  VARIABLE_PATTERN.lastIndex = 0;
  while ((match = VARIABLE_PATTERN.exec(text)) !== null) {
    const name = match[1].trim();
    if (VALID_VARIABLE_REGEX.test(name)) {
      names.add(name);
    }
  }
  return Array.from(names);
}
