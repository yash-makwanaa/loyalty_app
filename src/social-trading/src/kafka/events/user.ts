import { IEvent, logger, registerTopic } from '@cashoco/shared';
import TOPICS from '../config';
import { GroupMember, ActivityFeed, Group } from '../../models';
import { Connection, connections } from 'mongoose';

@registerTopic(TOPICS.USER)
class User {
  static async consume_user_profile_deleted(message: IEvent) {
    const userId = message.data.user_id;
    const connection: Connection = connections[0];
    
    try {
      // Remove user from all groups
      await GroupMember.updateMany(
        { userId: userId },
        { isActive: false, leftAt: new Date() }
      );

      // Delete user's activities (or mark as deleted)
      await ActivityFeed.deleteMany({ userId: userId });

      // If user created groups, delete them (or transfer ownership - future enhancement)
      await Group.updateMany(
        { creatorId: userId },
        { deletedAt: new Date() }
      );

      logger.info(`Cleaned up social trading data for user ${userId}`);
    } catch (error) {
      logger.error(`Error cleaning up user data: ${error}`);
    }
  }

  static async consume_user_profile_updated(message: IEvent) {
    const userId = message.data.user_id;
    const firstName = message.data.first_name;
    const profilePic = message.data.profile_pic || message.data.profilePic;
    
    try {
      // Update cached first_name and profile_pic for all group memberships
      // This keeps the cached data in sync when users update their profiles
      const updateData: any = {};
      if (firstName !== undefined) {
        updateData.firstName = firstName;
      }
      if (profilePic !== undefined) {
        updateData.profilePic = profilePic;
      }

      if (Object.keys(updateData).length > 0) {
        await GroupMember.updateMany(
          { userId: userId },
          updateData
        );
        logger.info(`Updated cached profile info for user ${userId} in all groups`);
      }
    } catch (error) {
      logger.error(`Error updating cached user profile in groups: ${error}`);
    }
  }
}

export default User;

