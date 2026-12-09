/**
 * Tempo decorrido amigável em pt-BR a partir de um carimbo ISO ("há 3 min", "há 1 h").
 * Puro e sem dependências. Entrada ausente/ inválida ⇒ string vazia (o card omite o tempo).
 */
export function timeAgo(iso: string | null | undefined, now: number = Date.now()): string {
    if (!iso) {
        return '';
    }
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) {
        return '';
    }
    const diffMs = Math.max(0, now - then);
    const minutes = Math.floor(diffMs / 60000);

    if (minutes < 1) {
        return 'agora há pouco';
    }
    if (minutes < 60) {
        return `há ${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `há ${hours} h`;
    }
    const days = Math.floor(hours / 24);
    return `há ${days} d`;
}
