import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { ActivityFeed, GroupMember } from '../../models';

export const getFeed = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const groupId = req.query.groupId as string;
  const activityType = req.query.activityType as string;
  const label = req.query.label as string; // Filter by label/tag
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    let query: any = {
      visibility: { $ne: 'private' },
    };
    
    // Filter by label if provided
    if (label) {
      query['metadata.labels'] = label;
    }

    if (groupId) {
      // Verify user is member of the group
      const isMember = await GroupMember.findOne({
        groupId: groupId,
        userId: userId,
        isActive: true,
      });

      if (!isMember) {
        throw new BadRequestError('Not a member of this group');
      }

      query.$or = [
        { groupId: groupId },
        { sharedGroups: groupId },
      ];
    } else {
      // Get user's groups
      const userGroups = await GroupMember.find({
        userId: userId,
        isActive: true,
      }).select('groupId');

      const groupIds = userGroups.map((g) => g.groupId);

      if (groupIds.length > 0) {
        query.$or = [
          { userId: userId }, // User's own activities
          { groupId: { $in: groupIds } }, // Activities from user's groups
          { sharedGroups: { $in: groupIds } }, // Activities shared to user's groups
          { visibility: 'public' }, // Public activities
        ];
      } else {
        // User has no groups, show only their own activities and public ones
        query.$or = [
          { userId: userId },
          { visibility: 'public' },
        ];
      }
    }

    if (activityType) {
      query.activityType = activityType;
    }

    logger.info(`Feed query for user ${userId}, groupId: ${groupId || 'all'}: ${JSON.stringify(query)}`);
    
    const activities = await ActivityFeed.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset)
      .select('-__v')
      .lean();

    // Get unique user IDs from activities
    const userIds = [...new Set(activities.map((a: any) => a.userId))];
    
    // Fetch user first names from GroupMember (cached data)
    const userMembers = await GroupMember.find({
      userId: { $in: userIds },
      isActive: true,
    })
      .select('userId firstName')
      .lean();

    // Create a map of userId -> firstName
    const userFirstNameMap = new Map<string, string | null>();
    userMembers.forEach((member: any) => {
      userFirstNameMap.set(member.userId, member.firstName || null);
    });

    // Enrich activities with user first names
    const enrichedActivities = activities.map((activity: any) => ({
      ...activity,
      userFirstName: userFirstNameMap.get(activity.userId) || null,
    }));

    const total = await ActivityFeed.countDocuments(query);

    logger.info(`Found ${activities.length} activities out of ${total} total for user ${userId}`);

    res.json({
      activities: enrichedActivities,
      total,
      hasMore: offset + limit < total,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching feed: ${error}`);
    throw new BadRequestError(`Failed to fetch feed: ${error.message}`);
  }
};

export const getUserFeed = async (req: Request, res: Response) => {
  const targetUserId = req.params.userId;
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  try {
    const query: any = {
      userId: targetUserId,
      visibility: { $ne: 'private' },
    };

    const activities = await ActivityFeed.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset)
      .select('-__v');

    const total = await ActivityFeed.countDocuments(query);

    res.json({
      activities,
      total,
      hasMore: offset + limit < total,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching user feed: ${error}`);
    throw new BadRequestError(`Failed to fetch user feed: ${error.message}`);
  }
};

export const getGroupFeed = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    // Verify user is member of the group
    const isMember = await GroupMember.findOne({
      groupId: groupId,
      userId: userId,
      isActive: true,
    });

    if (!isMember) {
      throw new BadRequestError('Not a member of this group');
    }

    const query: any = {
      $or: [
        { groupId: groupId },
        { sharedGroups: groupId },
      ],
      visibility: { $ne: 'private' },
    };

    const activities = await ActivityFeed.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset)
      .select('-__v');

    const total = await ActivityFeed.countDocuments(query);

    res.json({
      activities,
      total,
      hasMore: offset + limit < total,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching group feed: ${error}`);
    throw new BadRequestError(`Failed to fetch group feed: ${error.message}`);
  }
};

