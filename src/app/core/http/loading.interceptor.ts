import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from './loading-service';
import { SILENT_REQUEST } from './http-context';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
    if (req.context.get(SILENT_REQUEST)) {
        return next(req);
    }
    const loading = inject(LoadingService);
    loading.begin();
    return next(req).pipe(finalize(() => loading.end()));
};
