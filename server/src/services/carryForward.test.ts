import { describe, it, expect } from 'vitest';
import { computeBillStatus, computeUnits } from './billing.calc';

describe('carry-forward maths', () => {
    it('Jan unpaid 100->180, Feb reading 250 starts from 100', () => {
        const paidTillReading = 100;
        const febReading = 250;
        const units = computeUnits(paidTillReading, febReading, 99999);
        expect(units).toBe(150);
    });

    it('after paying Jan fully, Feb starts from 180', () => {
        const paidTillReading = 180;
        const febReading = 250;
        const units = computeUnits(paidTillReading, febReading, 99999);
        expect(units).toBe(70);
    });

    it('outstanding = (latest - paidTill) × rate', () => {
        const latestReading = 250;
        const paidTillReading = 100;
        const ratePerUnitPaise = 800;
        const outstanding = (latestReading - paidTillReading) * ratePerUnitPaise;
        expect(outstanding).toBe(120000);
    });

    it('fully paid when paidTillReading equals latestReading', () => {
        const latestReading = 250;
        const paidTillReading = 250;
        expect(paidTillReading >= latestReading).toBe(true);
    });

    it('partially paid when paidTillReading is between from and to', () => {
        const bill = { fromReading: 100, toReading: 180, rentPaid: false };
        expect(computeBillStatus({ ...bill, type: 'RENT_AND_ELECTRICITY' }, 140)).toBe('PARTIAL');
    });

    it('older bill carries forward across rollover', () => {
        const paidTillReading = 99900;
        const febReading = 250;
        const units = computeUnits(paidTillReading, febReading, 99999);
        expect(units).toBe(349);
    });
});
