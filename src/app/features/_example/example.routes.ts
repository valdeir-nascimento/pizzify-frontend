import { Routes } from '@angular/router';
import { ExampleGateway } from './application/ports/example.gateway';
import { CreateExampleUseCase } from './application/create/create-example.use-case';
import { GetExampleUseCase } from './application/get/get-example.use-case';
import { ExampleHttpGateway } from './infrastructure/example-http.gateway';

/**
 * Raiz de composição da feature (fora das camadas): vincula a porta ao adapter e
 * registra os casos de uso no injetor da rota. É o único lugar que conhece a
 * `infrastructure` e a `application` ao mesmo tempo — a apresentação não a importa.
 */
export const exampleRoutes: Routes = [
    {
        path: '',
        providers: [
            { provide: ExampleGateway, useClass: ExampleHttpGateway },
            GetExampleUseCase,
            CreateExampleUseCase,
        ],
        loadComponent: () => import('./presentation/example-page').then((m) => m.ExamplePage),
    },
];
