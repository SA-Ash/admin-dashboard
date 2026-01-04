#!/bin/bash
# Script to create the alerts room on Matrix server
# Run this on your Matrix server (192.168.0.189)

echo "=== Creating JJAWAN Alerts Room ==="
echo ""

# Step 1: Login as admin to get access token
echo "Step 1: Logging in as admin..."
read -p "Enter admin username (without @): " ADMIN_USER
read -sp "Enter admin password: " ADMIN_PASS
echo ""

LOGIN_RESPONSE=$(curl -s -X POST "http://localhost:8008/_matrix/client/v3/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"type\": \"m.login.password\",
    \"identifier\": {
      \"type\": \"m.id.user\",
      \"user\": \"@${ADMIN_USER}:matrix.magickplace.com\"
    },
    \"password\": \"${ADMIN_PASS}\"
  }")

ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ Login failed! Check your credentials."
  echo "Response: $LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful!"
echo ""

# Step 2: Create alerts room
echo "Step 2: Creating alerts room..."
ROOM_RESPONSE=$(curl -s -X POST "http://localhost:8008/_matrix/client/v3/createRoom" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "System Alerts",
    "topic": "Emergency and system notifications - DO NOT LEAVE THIS ROOM",
    "preset": "public_chat",
    "room_alias_name": "alerts",
    "power_level_content_override": {
      "events_default": 100,
      "users_default": 0,
      "invite": 100,
      "kick": 100,
      "ban": 100,
      "redact": 100,
      "state_default": 100,
      "users": {
        "@'${ADMIN_USER}':matrix.magickplace.com": 100
      }
    }
  }')

ROOM_ID=$(echo $ROOM_RESPONSE | grep -o '"room_id":"[^"]*' | cut -d'"' -f4)

if [ -z "$ROOM_ID" ]; then
  echo "❌ Room creation failed!"
  echo "Response: $ROOM_RESPONSE"
  exit 1
fi

echo "✅ Alerts room created successfully!"
echo ""
echo "=== IMPORTANT: Save these values ==="
echo "Room ID: $ROOM_ID"
echo "Room Alias: #alerts:matrix.magickplace.com"
echo ""
echo "Next steps:"
echo "1. Update admin-dashboard/src/api/matrixApi.js"
echo "   Replace: const ALERTS_ROOM_ID = '!REPLACE_WITH_YOUR_ROOM_ID:matrix.magickplace.com';"
echo "   With:    const ALERTS_ROOM_ID = '$ROOM_ID';"
echo ""
echo "2. Update Flutter app as per the guide"
echo ""
