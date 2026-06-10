import bcrypt from 'bcryptjs';

export async function verifyPassword(hash, password) {
  return await bcrypt.verify(hash, password);
}
