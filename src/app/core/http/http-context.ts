import { HttpContext, HttpContextToken } from '@angular/common/http';

export const PUBLIC_REQUEST = new HttpContextToken<boolean>(() => false);
export const SILENT_REQUEST = new HttpContextToken<boolean>(() => false);

export function publicRequest(context: HttpContext = new HttpContext()): HttpContext {
    return context.set(PUBLIC_REQUEST, true);
}

export function silentRequest(context: HttpContext = new HttpContext()): HttpContext {
    return context.set(SILENT_REQUEST, true);
}
