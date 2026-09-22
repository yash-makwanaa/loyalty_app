import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { Group, GroupMember } from '../../models';
import { IEvent, topicsRegistry } from '@cashoco/shared';
import TOPICS from '../../kafka/config';
import { generateInviteCode } from '../../utils';
import { fetchUserProfile } from '../../utils/identity-service';

export const createGroup = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  const { name, description, type = 'public' } = req.body;

  if (!name) {
    throw new BadRequestError('Group name is required');
  }

  try {
    // Generate 6-digit invite code for all groups (public and private)
    const inviteCode = generateInviteCode();

    const group = await Group.create({
      name,
      description,
      type,
      inviteCode,
      creatorId: userId,
      memberCount: 1,
    });

    // Add creator as member
    await GroupMember.create({
      groupId: group.id,
      userId: userId,
      role: 'member',
      isActive: true,
    });

    // Publish Kafka event (fallback to static event type if registry not configured)
    const producer = req.app.locals.kafkaProducer;
    let createdEventType = 'GROUP_CREATED';
    const createdTopicConfig = topicsRegistry[TOPICS.SOCIAL_TRADING];
    if (createdTopicConfig && typeof createdTopicConfig.produce_group_created === 'function') {
      createdEventType = createdTopicConfig.produce_group_created();
    }
    const kafkaEvent: IEvent = {
      event_type: createdEventType,
      data: {
        group_id: group.id,
        creator_id: userId,
        group_name: name,
        group_type: type,
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);

    res.json({
      id: group.id,
      name: group.name,
      type: group.type,
      inviteCode: group.inviteCode,
      memberCount: group.memberCount,
      createdAt: group.createdAt,
    }).status(201);
  } catch (error: any) {
    logger.error(`Error creating group: ${error}`);
    throw new BadRequestError(`Failed to create group: ${error.message}`);
  }
};

export const getGroups = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const search = req.query.search as string;
  const type = req.query.type as string;
  const sortBy = req.query.sortBy as string; // 'memberCount' or 'createdAt'
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  try {
    const query: any = { deletedAt: null };

    if (type && (type === 'public' || type === 'private')) {
      query.type = type;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Determine sort order
    let sortOrder: any = { createdAt: -1 }; // Default: newest first
    if (sortBy === 'memberCount') {
      sortOrder = { memberCount: -1, createdAt: -1 }; // Sort by member count descending, then by creation date
    }

    const groups = await Group.find(query)
      .sort(sortOrder)
      .limit(limit)
      .skip(offset)
      .select('id name description type memberCount createdAt imageUrl');

    // Sync memberCount for all groups to ensure accuracy
    for (const group of groups) {
      const actualMemberCount = await GroupMember.countDocuments({
        groupId: group.id,
        isActive: true,
      });
      if (group.memberCount !== actualMemberCount) {
        logger.warn(`Group ${group.id}: memberCount mismatch! DB has ${group.memberCount}, actual members: ${actualMemberCount}. Syncing...`);
        await Group.updateOne({ id: group.id }, { memberCount: actualMemberCount });
        group.memberCount = actualMemberCount;
      }
    }

    const total = await Group.countDocuments(query);

    res.json({
      groups,
      total,
      limit,
      offset,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching groups: ${error}`);
    throw new BadRequestError(`Failed to fetch groups: ${error.message}`);
  }
};

export const getMyGroups = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    // Get all groups user is a member of
    const memberships = await GroupMember.find({
      userId: userId,
      isActive: true,
    }).select('groupId');

    const groupIds = memberships.map((m) => m.groupId);

    if (groupIds.length === 0) {
      return res.json({
        groups: [],
        total: 0,
        limit: 20,
        offset: 0,
      }).status(200);
    }

    const groups = await Group.find({
      id: { $in: groupIds },
      deletedAt: null,
    })
      .sort({ memberCount: -1, createdAt: -1 })
      .select('id name description type memberCount createdAt imageUrl');

    res.json({
      groups,
      total: groups.length,
      limit: 20,
      offset: 0,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching user groups: ${error}`);
    throw new BadRequestError(`Failed to fetch user groups: ${error.message}`);
  }
};

export const getGroupById = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;

  try {
    const group = await Group.findOne({ id: groupId, deletedAt: null });

    if (!group) {
      throw new BadRequestError('Group not found');
    }

    const isMember = await GroupMember.findOne({
      groupId: groupId,
      userId: userId,
      isActive: true,
    });

    // Get members with cached user info
    const members = await GroupMember.find({
      groupId: groupId,
      isActive: true,
    })
      .sort({ joinedAt: -1 })
      .limit(50)
      .select('userId role joinedAt firstName profilePic');

    // Sync memberCount with actual active members count
    const actualMemberCount = members.length;
    if (group.memberCount !== actualMemberCount) {
      logger.warn(`Group ${groupId}: memberCount mismatch! DB has ${group.memberCount}, actual members: ${actualMemberCount}. Syncing...`);
      await Group.updateOne({ id: groupId }, { memberCount: actualMemberCount });
      group.memberCount = actualMemberCount;
    }

    logger.info(`Group ${groupId}: Found ${members.length} active members, group.memberCount=${group.memberCount}`);

    // Return members with cached user info (fetched when they joined, updated via Kafka events)
    const membersWithInfo = members.map((m) => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      firstName: m.firstName || null,
      profilePic: m.profilePic || null,
    }));

    const response = {
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        type: group.type,
        memberCount: group.memberCount,
        createdAt: group.createdAt,
        imageUrl: group.imageUrl,
        bannerUrl: group.bannerUrl,
      },
      isMember: !!isMember,
      members: membersWithInfo,
    };

    logger.info(`Group ${groupId} response: memberCount=${response.group.memberCount}, members.length=${response.members.length}, isMember=${response.isMember}`);

    res.json(response).status(200);
  } catch (error: any) {
    logger.error(`Error fetching group: ${error}`);
    throw new BadRequestError(`Failed to fetch group: ${error.message}`);
  }
};

export const joinGroup = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;
  const { inviteCode, first_name } = req.body; // Accept first_name from request body

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    const group = await Group.findOne({ id: groupId, deletedAt: null });

    if (!group) {
      throw new BadRequestError('Group not found');
    }

    // Check if already a member
    const existingMember = await GroupMember.findOne({
      groupId: groupId,
      userId: userId,
    });

    if (existingMember) {
      if (existingMember.isActive) {
        throw new BadRequestError('Already a member of this group');
      } else {
        // Rejoin - try to fetch fresh profile data
        const authToken = req.header('authorization');
        if (authToken) {
          try {
            const userProfile = await fetchUserProfile(userId, authToken);
            existingMember.firstName = userProfile?.first_name || existingMember.firstName;
            existingMember.profilePic = userProfile?.profile_pic || existingMember.profilePic;
          } catch (error) {
            logger.warn(`Failed to fetch profile for rejoining user ${userId}: ${error}`);
          }
        }
        existingMember.isActive = true;
        existingMember.leftAt = undefined;
        await existingMember.save();
      }
    } else {
      // For private groups, verify invite code
      if (group.type === 'private') {
        if (!inviteCode || inviteCode !== group.inviteCode) {
          throw new BadRequestError('Invalid invite code');
        }
      }

      // Try to get first_name from request body first (from signup), then try identity service
      let firstName = first_name || null;
      let profilePic = null;

      // If first_name not provided, try to fetch from identity service
      if (!firstName) {
        const authToken = req.header('authorization');
        if (authToken) {
          try {
            const userProfile = await fetchUserProfile(userId, authToken);
            firstName = userProfile?.first_name || null;
            profilePic = userProfile?.profile_pic || null;
            logger.info(`Fetched profile for user ${userId} when joining group ${groupId}`);
          } catch (error) {
            logger.warn(`Failed to fetch profile for user ${userId}: ${error}`);
          }
        }
      }

      // Create new membership with cached profile data
      await GroupMember.create({
        groupId: groupId,
        userId: userId,
        role: 'member',
        isActive: true,
        firstName: firstName,
        profilePic: profilePic,
      });

      // Update member count
      await Group.updateOne({ id: groupId }, { $inc: { memberCount: 1 } });
    }

    // Refresh group to get updated memberCount
    const updatedGroup = await Group.findOne({ id: groupId });
    
    // Get group members for response (with cached profile data)
    const members = await GroupMember.find({
      groupId: groupId,
      isActive: true,
    })
      .sort({ joinedAt: -1 })
      .limit(50)
      .select('userId role joinedAt firstName profilePic');

    // Map members with cached user info
    const membersWithInfo = members.map((m) => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      firstName: m.firstName || null,
      profilePic: m.profilePic || null,
    }));

    // Publish Kafka event (fallback to static event type if registry not configured)
    const producer = req.app.locals.kafkaProducer;
    let eventType = 'GROUP_JOINED';
    const topicConfig = topicsRegistry[TOPICS.SOCIAL_TRADING];
    if (topicConfig && typeof topicConfig.produce_group_joined === 'function') {
      eventType = topicConfig.produce_group_joined();
    }
    const kafkaEvent: IEvent = {
      event_type: eventType,
      data: {
        group_id: groupId,
        user_id: userId,
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);

    res.json({
      success: true,
      group: {
        id: updatedGroup?.id || group.id,
        name: updatedGroup?.name || group.name,
        description: updatedGroup?.description || group.description,
        type: updatedGroup?.type || group.type,
        memberCount: updatedGroup?.memberCount || group.memberCount,
        imageUrl: updatedGroup?.imageUrl || group.imageUrl,
        createdAt: updatedGroup?.createdAt || group.createdAt,
      },
      members: membersWithInfo,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error joining group: ${error}`);
    throw new BadRequestError(`Failed to join group: ${error.message}`);
  }
};

// New endpoint: Join group by invite code
export const joinGroupByInviteCode = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const { inviteCode, first_name } = req.body; // Accept first_name from request body

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  if (!inviteCode || inviteCode.length !== 6) {
    throw new BadRequestError('Invalid invite code format');
  }

  try {
    // Find group by invite code
    const group = await Group.findOne({
      inviteCode: inviteCode.toUpperCase(),
      deletedAt: null,
    });

    if (!group) {
      throw new BadRequestError('Group not found with this invite code');
    }

    // Check if already a member
    const existingMember = await GroupMember.findOne({
      groupId: group.id,
      userId: userId,
    });

    if (existingMember) {
      if (existingMember.isActive) {
        throw new BadRequestError('Already a member of this group');
      } else {
        // Rejoin - try to fetch fresh profile data
        const authToken = req.header('authorization');
        if (authToken) {
          try {
            const userProfile = await fetchUserProfile(userId, authToken);
            existingMember.firstName = userProfile?.first_name || existingMember.firstName;
            existingMember.profilePic = userProfile?.profile_pic || existingMember.profilePic;
          } catch (error) {
            logger.warn(`Failed to fetch profile for rejoining user ${userId}: ${error}`);
          }
        }
        existingMember.isActive = true;
        existingMember.leftAt = undefined;
        await existingMember.save();
      }
    } else {
      // Try to get first_name from request body first (from signup), then try identity service
      let firstName = first_name || null;
      let profilePic = null;

      // If first_name not provided, try to fetch from identity service
      if (!firstName) {
        const authToken = req.header('authorization');
        if (authToken) {
          try {
            const userProfile = await fetchUserProfile(userId, authToken);
            firstName = userProfile?.first_name || null;
            profilePic = userProfile?.profile_pic || null;
            logger.info(`Fetched profile for user ${userId} when joining group ${group.id} by invite code`);
          } catch (error) {
            logger.warn(`Failed to fetch profile for user ${userId}: ${error}`);
          }
        }
      }

      // Create new membership with cached profile data
      await GroupMember.create({
        groupId: group.id,
        userId: userId,
        role: 'member',
        isActive: true,
        firstName: firstName,
        profilePic: profilePic,
      });

      // Update member count
      await Group.updateOne({ id: group.id }, { $inc: { memberCount: 1 } });
    }

    // Refresh group to get updated memberCount
    const updatedGroup = await Group.findOne({ id: group.id });
    
    // Get ALL group members for response (with cached profile data)
    const members = await GroupMember.find({
      groupId: group.id,
      isActive: true,
    })
      .sort({ joinedAt: -1 })
      .limit(50)
      .select('userId role joinedAt firstName profilePic');

    // Map members with cached user info
    const membersWithInfo = members.map((m) => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      firstName: m.firstName || null,
      profilePic: m.profilePic || null,
    }));

    // Publish Kafka event (fallback to static event type if registry not configured)
    const producer = req.app.locals.kafkaProducer;
    let joinedEventType = 'GROUP_JOINED';
    const joinedTopicConfig = topicsRegistry[TOPICS.SOCIAL_TRADING];
    if (joinedTopicConfig && typeof joinedTopicConfig.produce_group_joined === 'function') {
      joinedEventType = joinedTopicConfig.produce_group_joined();
    }
    const kafkaEvent: IEvent = {
      event_type: joinedEventType,
      data: {
        group_id: group.id,
        user_id: userId,
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);

    res.json({
      success: true,
      group: {
        id: updatedGroup?.id || group.id,
        name: updatedGroup?.name || group.name,
        description: updatedGroup?.description || group.description,
        type: updatedGroup?.type || group.type,
        memberCount: updatedGroup?.memberCount || group.memberCount,
        imageUrl: updatedGroup?.imageUrl || group.imageUrl,
        createdAt: updatedGroup?.createdAt || group.createdAt,
      },
      members: membersWithInfo,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error joining group by invite code: ${error}`);
    throw new BadRequestError(`Failed to join group: ${error.message}`);
  }
};

export const leaveGroup = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    const member = await GroupMember.findOne({
      groupId: groupId,
      userId: userId,
      isActive: true,
    });

    if (!member) {
      throw new BadRequestError('Not a member of this group');
    }

    member.isActive = false;
    member.leftAt = new Date();
    await member.save();

    // Update member count
    await Group.updateOne({ id: groupId }, { $inc: { memberCount: -1 } });

    // Publish Kafka event (fallback to static event type if registry not configured)
    const producer = req.app.locals.kafkaProducer;
    let leftEventType = 'GROUP_LEFT';
    const leftTopicConfig = topicsRegistry[TOPICS.SOCIAL_TRADING];
    if (leftTopicConfig && typeof leftTopicConfig.produce_group_left === 'function') {
      leftEventType = leftTopicConfig.produce_group_left();
    }
    const kafkaEvent: IEvent = {
      event_type: leftEventType,
      data: {
        group_id: groupId,
        user_id: userId,
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);

    res.json({
      success: true,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error leaving group: ${error}`);
    throw new BadRequestError(`Failed to leave group: ${error.message}`);
  }
};

export const deleteGroup = async (req: Request, res: Response) => {
  const trackerId = req.header('x-request-id');
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    const group = await Group.findOne({ id: groupId, deletedAt: null });

    if (!group) {
      throw new BadRequestError('Group not found');
    }

    if (group.creatorId !== userId) {
      throw new BadRequestError('Only group creator can delete the group');
    }

    // Soft delete
    group.deletedAt = new Date();
    await group.save();

    // Deactivate all memberships
    await GroupMember.updateMany(
      { groupId: groupId },
      { isActive: false, leftAt: new Date() }
    );

    // Publish Kafka event (fallback to static event type if registry not configured)
    const producer = req.app.locals.kafkaProducer;
    let deletedEventType = 'GROUP_DELETED';
    const deletedTopicConfig = topicsRegistry[TOPICS.SOCIAL_TRADING];
    if (deletedTopicConfig && typeof deletedTopicConfig.produce_group_deleted === 'function') {
      deletedEventType = deletedTopicConfig.produce_group_deleted();
    }
    const kafkaEvent: IEvent = {
      event_type: deletedEventType,
      data: {
        group_id: groupId,
        creator_id: userId,
        tracker_id: trackerId,
      },
    };
    producer.sendMessage(TOPICS.SOCIAL_TRADING, kafkaEvent);

    res.json({
      success: true,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error deleting group: ${error}`);
    throw new BadRequestError(`Failed to delete group: ${error.message}`);
  }
};
