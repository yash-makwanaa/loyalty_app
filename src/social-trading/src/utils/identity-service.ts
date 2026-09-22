import axios from 'axios';
import { logger } from '@cashoco/shared';

// Identity service URL - use service name in Kubernetes, or full URL for external access
const IDENTITY_SERVICE_URL = process.env.IDENTITY_SERVICE_URL || 'http://identity-service:8000';
const INTERNAL_AUTH_TOKEN = process.env.INTERNAL_AUTH_TOKEN; // Optional internal service auth token

export interface UserProfile {
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone_number: string | null;
  profile_pic?: string | null;
}

/**
 * Fetch user profile from identity service
 * Note: The identity service endpoint requires the authenticated user to match the requested user_id.
 * For fetching other users' profiles, we need to use the user's auth token from the request.
 * 
 * @param userId - User ID to fetch profile for
 * @param authToken - Auth token from the requesting user (required for fetching other users' profiles)
 * @returns User profile or null if not found
 */
export async function fetchUserProfile(
  userId: string,
  authToken?: string,
): Promise<UserProfile | null> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Use provided auth token, or fall back to internal auth token for service-to-service calls
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    } else if (INTERNAL_AUTH_TOKEN) {
      headers['Authorization'] = `Bearer ${INTERNAL_AUTH_TOKEN}`;
    } else {
      logger.warn(`No auth token provided for fetching user ${userId} profile`);
      return null;
    }

    // Use internal service URL format: /api/user/{userId}/
    // The identity service expects this path format
    const url = IDENTITY_SERVICE_URL.includes('http')
      ? `${IDENTITY_SERVICE_URL}/api/user/${userId}/`
      : `http://${IDENTITY_SERVICE_URL}/api/user/${userId}/`;

    const response = await axios.get<UserProfile>(url, {
      headers,
      timeout: 5000, // 5 second timeout
    });

    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      logger.warn(`User ${userId} not found in identity service`);
      return null;
    }
    if (error.response?.status === 403 || error.response?.status === 401) {
      logger.warn(`Unauthorized to fetch user ${userId} profile - may need internal endpoint`);
      return null;
    }
    logger.error(`Error fetching user profile for ${userId}: ${error.message}`);
    return null;
  }
}

/**
 * Fetch multiple user profiles in parallel
 * Note: This will use the provided auth token for all requests.
 * The identity service may restrict access based on the authenticated user.
 * 
 * @param userIds - Array of user IDs to fetch
 * @param authToken - Auth token from the requesting user
 * @returns Map of userId -> UserProfile
 */
export async function fetchUserProfiles(
  userIds: string[],
  authToken?: string,
): Promise<Map<string, UserProfile>> {
  const userMap = new Map<string, UserProfile>();

  if (userIds.length === 0) {
    return userMap;
  }

  // Fetch all profiles in parallel
  const promises = userIds.map(async (userId) => {
    const profile = await fetchUserProfile(userId, authToken);
    if (profile) {
      userMap.set(userId, profile);
    }
  });

  await Promise.all(promises);

  return userMap;
}
