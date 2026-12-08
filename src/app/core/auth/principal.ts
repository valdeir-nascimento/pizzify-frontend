import { Role } from './role';

export interface Principal {
    readonly subject: string;
    readonly roles: readonly Role[];
    readonly displayName?: string;
}
