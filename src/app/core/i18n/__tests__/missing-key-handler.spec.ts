import { SafeMissingKeyHandler } from '../missing-key-handler';

describe('SafeMissingKeyHandler', () => {
    it('usa a própria chave como fallback seguro (nunca vazio)', () => {
        const handler = new SafeMissingKeyHandler();

        const result = handler.handle('shell.inexistente');

        expect(result).toBe('shell.inexistente');
        expect(result.length).toBeGreaterThan(0);
    });
});
