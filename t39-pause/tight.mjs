const m = await import(process.argv[2] + '/src/buildings/suburbs.js');
console.log(Object.entries(m.LOOKS).filter(([, l]) => l.tight && l.seed === 255).map(([k]) => k), Object.values(m.LOOKS).filter((l) => l.tight).length, 'tight');
