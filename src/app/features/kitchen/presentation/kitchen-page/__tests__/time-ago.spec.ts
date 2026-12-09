import { timeAgo } from '../time-ago';

describe('timeAgo', () => {
    const now = new Date('2026-12-09T12:00:00Z').getTime();

    it('string vazia quando o carimbo está ausente', () => {
        expect(timeAgo(null, now)).toBe('');
        expect(timeAgo(undefined, now)).toBe('');
        expect(timeAgo('not-a-date', now)).toBe('');
    });

    it('menos de 1 min → "agora há pouco"', () => {
        expect(timeAgo('2026-12-09T11:59:40Z', now)).toBe('agora há pouco');
    });

    it('minutos', () => {
        expect(timeAgo('2026-12-09T11:57:00Z', now)).toBe('há 3 min');
    });

    it('horas', () => {
        expect(timeAgo('2026-12-09T10:00:00Z', now)).toBe('há 2 h');
    });

    it('dias', () => {
        expect(timeAgo('2026-12-07T12:00:00Z', now)).toBe('há 2 d');
    });
});
