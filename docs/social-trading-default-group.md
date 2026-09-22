# Default Group: "Super OGs"

## Overview

The social-trading service automatically creates a default public group called **"Super OGs"** when the service starts up, if it doesn't already exist.

## Implementation

### Initialization

The initialization happens in `src/social-trading/src/utils/initialize.ts` and is called automatically when the service starts (after database connection).

### Group Details

- **Name:** Super OGs
- **Description:** The original group for all early adopters and crypto enthusiasts
- **Type:** Public (anyone can join)
- **Image:** `Satoshi-Nakamoto-biz-1341874258.png`
- **Creator ID:** System user (configurable via `DEFAULT_GROUP_CREATOR_ID` env var)

### Configuration

Environment variables can be used to customize the default group:

- `DEFAULT_GROUP_IMAGE_URL`: Override the image URL (default: `https://storage.casho.co/images/groups/Satoshi-Nakamoto-biz-1341874258.png`)
- `DEFAULT_GROUP_CREATOR_ID`: Override the creator ID (default: `00000000-0000-0000-0000-000000000000`)

### Behavior

- The initialization runs **once** when the service starts
- It checks if a group with name "Super OGs" already exists
- If it exists, it skips creation (no duplicate groups)
- If it doesn't exist, it creates the group
- Errors during initialization are logged but don't prevent the service from starting

### Image File

The image file `Satoshi-Nakamoto-biz-1341874258.png` is located at:
- **Local:** `/orb/Satoshi-Nakamoto-biz-1341874258.png`
- **Production:** Should be uploaded to CDN/storage at the configured URL

### Logs

When the service starts, you'll see one of these log messages:

- `Default group "Super OGs" already exists` - Group was found, no action taken
- `Default group "Super OGs" created successfully with ID: <group-id>` - Group was created
- `Error initializing default group: <error>` - Error occurred (service still starts)

## Testing

After deployment, verify the group was created:

```bash
# Check logs
kubectl logs -l app=social-trading --tail=50 | grep "Super OGs"

# Query the API (with auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
     https://backend.staging.casho.co/api/social-trading/groups?search=Super
```

## Notes

- The group is created with `memberCount: 0` initially
- Users can join this group like any other public group
- The group image URL should point to a publicly accessible CDN/storage location
- The image file needs to be uploaded to the configured storage location for production use

