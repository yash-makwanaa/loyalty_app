import { logger } from '@cashoco/shared';
import { Group } from '../models';

const DEFAULT_GROUP_NAME = 'Super OGs';
const DEFAULT_GROUP_DESCRIPTION = 'The original group for all early adopters and crypto enthusiasts';
const DEFAULT_GROUP_IMAGE_URL = process.env.DEFAULT_GROUP_IMAGE_URL || 
  'https://storage.casho.co/images/groups/Satoshi-Nakamoto-biz-1341874258.png';
const DEFAULT_CREATOR_ID = process.env.DEFAULT_GROUP_CREATOR_ID || '00000000-0000-0000-0000-000000000000';

function generateInviteCode(): string {
  // Generate 6-character alphanumeric code
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export const initializeDefaultGroup = async (): Promise<void> => {
  try {
    // Check if the default group already exists
    const existingGroup = await Group.findOne({
      name: DEFAULT_GROUP_NAME,
      deletedAt: null,
    });

    if (existingGroup) {
      logger.info(`Default group "${DEFAULT_GROUP_NAME}" already exists`);
      return;
    }

    // Generate invite code for default group
    const inviteCode = generateInviteCode();

    // Create the default group
    const defaultGroup = await Group.create({
      name: DEFAULT_GROUP_NAME,
      description: DEFAULT_GROUP_DESCRIPTION,
      type: 'public',
      creatorId: DEFAULT_CREATOR_ID,
      imageUrl: DEFAULT_GROUP_IMAGE_URL,
      inviteCode: inviteCode,
      memberCount: 0,
    });

    logger.info(`Default group "${DEFAULT_GROUP_NAME}" created successfully with ID: ${defaultGroup.id}`);
  } catch (error: any) {
    logger.error(`Error initializing default group: ${error.message}`);
    // Don't throw - allow service to start even if group creation fails
  }
};

