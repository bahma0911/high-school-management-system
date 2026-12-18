import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { Subcity } from '../../../config/location.enum.js';
import { Role } from '../../../config/roles.enum.js';
import { Sex } from '../../../config/sex.enum.js';
import { RegisterUserDTO } from './register-user.dto.js';

function basePayload(overrides: Record<string, unknown> = {}) {
  return {
    username: '  selam.tadesse  ',
    password: 'Password1',
    firstName: 'Selam',
    fathersName: 'Tadesse',
    grandFathersname: 'Bekele',
    role: Role.STUDENT,
    DOB: '2009-05-10',
    sex: Sex.F,
    phoneNumber: '0911 22 33 44',
    subcity: Subcity.BOLE,
    woreda: 3,
    ...overrides,
  };
}

describe('RegisterUserDTO', () => {
  it('accepts a valid payload, trims username, and normalizes Ethiopian phone number', async () => {
    const dto = plainToInstance(RegisterUserDTO, basePayload());
    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.username).toBe('selam.tadesse');
    expect(dto.phoneNumber).toBe('+251911223344');
  });

  it('rejects passwords shorter than 8 characters or missing letters/digits (NFR-9.2)', async () => {
    const tooShort = plainToInstance(
      RegisterUserDTO,
      basePayload({ password: 'Ab1' }),
    );
    const lettersOnly = plainToInstance(
      RegisterUserDTO,
      basePayload({ password: 'PasswordOnly' }),
    );
    const digitsOnly = plainToInstance(
      RegisterUserDTO,
      basePayload({ password: '12345678' }),
    );

    expect((await validate(tooShort)).length).toBeGreaterThan(0);
    expect((await validate(lettersOnly)).length).toBeGreaterThan(0);
    expect((await validate(digitsOnly)).length).toBeGreaterThan(0);
  });
});
