export function camelToSnake(str: string): string {
  const converted = str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  return converted.startsWith('_') ? converted.slice(1) : converted;
}

export function convertToSnakeCase(input: any): any {
  if (typeof input === 'object' && input !== null) {
    if (Array.isArray(input)) {
      return input.map(convertToSnakeCase);
    } else {
      const newObj: { [key: string]: any } = {};
      for (const key in input) {
        if (input.hasOwnProperty(key)) {
          newObj[camelToSnake(key)] = convertToSnakeCase(input[key]);
        }
      }
      return newObj;
    }
  }
  return input;
}
