// Sin dependencias de runtime nuevas: el bundle del juego no carga librerías salvo las de esta lista.
// Agregar una es una decisión explícita: se suma acá, en el mismo PR, con el motivo.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const PERMITIDAS: Record<string, string> = {
  '@huggingface/transformers': 'clasificador de la charla (EmbeddingGemma) en el navegador',
};

describe('dependencias de runtime', () => {
  it('solo las permitidas', () => {
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    const extra = Object.keys(pkg.dependencies ?? {}).filter((name) => !(name in PERMITIDAS));
    expect(extra, 'dependencia de runtime nueva: ¿hace falta? si sí, sumala a PERMITIDAS con el motivo').toEqual([]);
  });
});
