import { Request, Response } from 'express';
import { BadRequestError, logger } from '@cashoco/shared';
import { GroupMember, Group } from '../../models';

export const getGroupMembers = async (req: Request, res: Response) => {
  const userId = req.currentUser?.user_id;
  const groupId = req.params.groupId;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  if (!userId) {
    throw new BadRequestError('User not authenticated');
  }

  try {
    // Verify group exists
    const group = await Group.findOne({ id: groupId, deletedAt: null });

    if (!group) {
      throw new BadRequestError('Group not found');
    }

    // Verify user is member (optional - could be public info)
    const isMember = await GroupMember.findOne({
      groupId: groupId,
      userId: userId,
      isActive: true,
    });

    // Get active members
    const members = await GroupMember.find({
      groupId: groupId,
      isActive: true,
    })
      .sort({ joinedAt: -1 })
      .limit(limit)
      .skip(offset)
      .select('userId role joinedAt firstName profilePic');

    const total = await GroupMember.countDocuments({
      groupId: groupId,
      isActive: true,
    });

    // Map members with cached user info (fetched when they joined, updated via Kafka events)
    const memberList = members.map((m) => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      firstName: m.firstName || null,
      profilePic: m.profilePic || null,
    }));

    res.json({
      members: memberList,
      total,
    }).status(200);
  } catch (error: any) {
    logger.error(`Error fetching group members: ${error}`);
    throw new BadRequestError(`Failed to fetch group members: ${error.message}`);
  }
};

