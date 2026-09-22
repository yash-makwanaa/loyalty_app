import { GmailAccount } from '../models';
import { GoogleService } from '../services';

export async function validateUser(userId: string) {
  const googleService = new GoogleService();
  const user = await GmailAccount.findOne({ userId: userId, isActive: true });
  if (!user) {
    throw new Error('User Gmail account not connected please connect it.');
  }
  const { accessToken } = await googleService.getAccessTokenForRefreshToken(user.refreshToken!);
  return { accessToken };
}
