// The features by the names that ?only= knows, read from their files, so also those still to come. The whole city takes two minutes to load
// on a machine without a graphics card, up to five beside other tests, and 5 GB: a test that needs only part of it says which part.
import { readdirSync, readFileSync } from 'node:fs';

const folder = new URL('../../src/features/', import.meta.url);

/** Those that wanted(name, code) says yes to, with commas between them. A file without a feature is a part of another one. */
export const featuresFor = (wanted) => readdirSync(folder).filter((file) => file.endsWith('.js')).flatMap((file) => {
  const code = readFileSync(new URL(file, folder), 'utf8'), name = /^(?:export default \{)?\s+name: '([^']+)'/m.exec(code)?.[1];
  return name && wanted(name, code) ? [name] : [];
}).join();
