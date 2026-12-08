import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast-service';

@Component({
    selector: 'pz-toast',
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './pz-toast.html',
    styleUrl: './pz-toast.scss',
})
export class PzToast {
    private readonly service = inject(ToastService);
    readonly toasts = this.service.toasts;

    dismiss(id: number): void {
        this.service.dismiss(id);
    }
}
