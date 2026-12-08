import { AccountRole } from '../../domain/account-role';
import { AccountStatus } from '../../domain/account-status';
import { RoleCodec } from '../role-codec';

describe('RoleCodec', () => {
    it('traduz códigos de papel da API (EN) para o domínio (PT)', () => {
        expect(RoleCodec.toRole('CUSTOMER')).toBe(AccountRole.CLIENTE);
        expect(RoleCodec.toRole('ADMIN')).toBe(AccountRole.ADMINISTRADOR);
        expect(RoleCodec.toRoles(['KITCHEN', 'DELIVERY'])).toEqual([
            AccountRole.COZINHA,
            AccountRole.ENTREGADOR,
        ]);
    });

    it('traduz papel do domínio de volta para o código da API', () => {
        expect(RoleCodec.toApiRole(AccountRole.GERENTE)).toBe('MANAGER');
    });

    it('traduz status nos dois sentidos', () => {
        expect(RoleCodec.toStatus('ACTIVE')).toBe(AccountStatus.ATIVA);
        expect(RoleCodec.toApiStatus(AccountStatus.INATIVA)).toBe('INACTIVE');
    });

    it('lança ao receber código desconhecido', () => {
        expect(() => RoleCodec.toRole('WIZARD')).toThrow();
    });
});
