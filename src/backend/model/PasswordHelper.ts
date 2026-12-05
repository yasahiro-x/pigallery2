import * as bcrypt from 'bcrypt';
import * as crypto from 'node:crypto';

export class PasswordHelper {
  public static cryptPassword(password: string): string {
    const salt = bcrypt.genSaltSync(9);
    return bcrypt.hashSync(password, salt);
  }

  // a missing user is compared against this, so a login takes as long whether or not the user name exists
  private static dummyHash: Promise<string> | null = null;

  public static async comparePassword(
      password: string | null | undefined,
      encryptedPassword: string | null | undefined
  ): Promise<boolean> {
    if (typeof password !== 'string') {
      return false; // bcrypt would throw
    }
    const hash = typeof encryptedPassword === 'string' ? encryptedPassword
      : await (PasswordHelper.dummyHash ??= bcrypt.hash(crypto.randomUUID(), 9));
    try {
      // async: compareSync would block the whole server for every login
      return await bcrypt.compare(password, hash) && hash === encryptedPassword;
      // eslint-disable-next-line no-empty
    } catch {
    }
    return false;
  }
}
