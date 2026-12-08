import { LoadingService } from '../loading-service';

describe('LoadingService', () => {
    it('liga ao iniciar e desliga quando todas as requisições concorrentes terminam', () => {
        const loading = new LoadingService();

        expect(loading.isLoading()).toBe(false);

        loading.begin();
        loading.begin();
        expect(loading.isLoading()).toBe(true);

        loading.end();
        expect(loading.isLoading()).toBe(true); // ainda há 1 ativa

        loading.end();
        expect(loading.isLoading()).toBe(false);
    });

    it('não fica negativo se end for chamado a mais', () => {
        const loading = new LoadingService();
        loading.end();
        expect(loading.isLoading()).toBe(false);
        loading.begin();
        expect(loading.isLoading()).toBe(true);
    });
});
