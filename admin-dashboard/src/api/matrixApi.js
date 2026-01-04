// Matrix Admin API Service
// Connects to Matrix Synapse Admin API for user management

// Configuration - Update these to match your server
// For internet access (ACTIVE):
const MATRIX_SERVER = 'https://matrix.magickplace.com';

// For local development (use this if your Matrix server is running locally):
// const MATRIX_SERVER = 'http://192.168.0.189:8008';

// IMPORTANT: Set this to match your homeserver.yaml server_name
const SERVER_NAME = 'matrix.magickplace.com';

// IMPORTANT: Alert room IDs for different severity levels
const ALERT_ROOMS = {
    emergency: '!REPLACE_WITH_EMERGENCY_ROOM_ID:matrix.magickplace.com', // Emergency alerts
    warning: '!UPGACmALOjZuNGxsRH:matrix.magickplace.com',                // Warning alerts
    info: '!wwZLIibVBaNzWqKHvr:matrix.magickplace.com'                    // Info alerts
};

// If neither works, try localhost:
// const MATRIX_SERVER = 'http://localhost:8008';
// const SERVER_NAME = 'localhost';

// Storage keys
const TOKEN_KEY = 'matrix_access_token';
const USER_KEY = 'matrix_user_id';

// Get stored credentials
export const getStoredAuth = () => {
    return {
        accessToken: sessionStorage.getItem(TOKEN_KEY),
        userId: sessionStorage.getItem(USER_KEY)
    };
};

// Store credentials
export const storeAuth = (accessToken, userId) => {
    sessionStorage.setItem(TOKEN_KEY, accessToken);
    sessionStorage.setItem(USER_KEY, userId);
};

// Clear credentials
export const clearAuth = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
};

// Check if authenticated
export const isAuthenticated = () => {
    const { accessToken } = getStoredAuth();
    return !!accessToken;
};

// Base fetch with auth
const apiFetch = async (endpoint, options = {}) => {
    const { accessToken } = getStoredAuth();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${MATRIX_SERVER}${endpoint}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const err = new Error(errorBody.error || `Request failed: ${response.status}`);
        err.status = response.status;
        err.body = errorBody;
        err.endpoint = endpoint;
        throw err;
    }

    return response.json();
};

// ===== Authentication =====

export const login = async (username, password) => {
    // Format username if needed
    const userId = username.includes(':')
        ? username
        : `@${username}:${SERVER_NAME}`;

    const response = await apiFetch('/_matrix/client/v3/login', {
        method: 'POST',
        body: JSON.stringify({
            type: 'm.login.password',
            identifier: {
                type: 'm.id.user',
                user: userId
            },
            password,
            initial_device_display_name: 'JJAWAN Admin Dashboard'
        })
    });

    storeAuth(response.access_token, response.user_id);
    return response;
};

export const logout = async () => {
    try {
        await apiFetch('/_matrix/client/v3/logout', { method: 'POST' });
    } finally {
        clearAuth();
    }
};

// ===== User Management =====

export const getUsers = async (from = 0, limit = 100, guests = false) => {
    const params = new URLSearchParams({
        from: from.toString(),
        limit: limit.toString(),
        guests: guests.toString()
    });

    return apiFetch(`/_synapse/admin/v2/users?${params}`);
};

export const getUser = async (userId) => {
    return apiFetch(`/_synapse/admin/v2/users/${encodeURIComponent(userId)}`);
};

export const createUser = async (username, password, displayName, admin = false) => {
    const userId = `@${username}:${SERVER_NAME}`;

    return apiFetch(`/_synapse/admin/v2/users/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        body: JSON.stringify({
            password,
            displayname: displayName,
            admin,
            deactivated: false
        })
    });
};

export const updateUser = async (userId, updates) => {
    return apiFetch(`/_synapse/admin/v2/users/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
    });
};

export const deactivateUser = async (userId, erase = false) => {
    return apiFetch(`/_synapse/admin/v1/deactivate/${encodeURIComponent(userId)}`, {
        method: 'POST',
        body: JSON.stringify({ erase })
    });
};

export const resetPassword = async (userId, newPassword, logoutDevices = true) => {
    return apiFetch(`/_synapse/admin/v1/reset_password/${encodeURIComponent(userId)}`, {
        method: 'POST',
        body: JSON.stringify({
            new_password: newPassword,
            logout_devices: logoutDevices
        })
    });
};

export const setAdmin = async (userId, isAdmin) => {
    return updateUser(userId, { admin: isAdmin });
};

// ===== Room Management =====

export const getRooms = async (from = 0, limit = 100) => {
    const params = new URLSearchParams({
        from: from.toString(),
        limit: limit.toString()
    });

    return apiFetch(`/_synapse/admin/v1/rooms?${params}`);
};

export const getRoom = async (roomId) => {
    return apiFetch(`/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}`);
};

export const getRoomMembers = async (roomId) => {
    return apiFetch(`/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}/members`);
};

// ===== Statistics & Presence =====

export const getServerStats = async () => {
    // Get user count
    const users = await getUsers(0, 1);

    // Get room count
    const rooms = await getRooms(0, 1);

    return {
        totalUsers: users.total || 0,
        totalRooms: rooms.total_rooms || 0
    };
};

// Get user presence (requires checking each user's presence)
export const getUserPresence = async (userId) => {
    try {
        const response = await apiFetch(`/_matrix/client/v3/presence/${encodeURIComponent(userId)}/status`);
        return response;
    } catch {
        return { presence: 'offline' };
    }
};

// ===== Server Info =====

export const getServerVersion = async () => {
    return apiFetch('/_matrix/client/versions');
};

export const getServerConfig = async () => {
    return apiFetch('/_synapse/admin/v1/server_version');
};

// ===== Emergency Alerts =====

export const sendEmergencyAlert = async (message, severity = 'emergency') => {
    // Get the appropriate room ID based on severity
    const roomId = ALERT_ROOMS[severity] || ALERT_ROOMS.emergency;

    const formattedMessage = {
        msgtype: 'm.text',
        body: message,
        format: 'org.matrix.custom.html',
        formatted_body: `<strong>[${severity.toUpperCase()}]</strong> ${message}`,
        // Custom data for push notifications
        'com.jjawan.alert': {
            severity: severity,
            timestamp: Date.now()
        }
    };

    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/send/m.room.message`,
        {
            method: 'POST',
            body: JSON.stringify(formattedMessage)
        }
    );
};

// ===== Utility Functions =====

export const formatUserId = (userId) => {
    // Extract username from @user:server.com format
    const match = userId.match(/@([^:]+):/);
    return match ? match[1] : userId;
};

export const getAvatarInitials = (displayName, userId) => {
    const name = displayName || formatUserId(userId);
    return name.substring(0, 2).toUpperCase();
};

export const getMatrixServer = () => MATRIX_SERVER;

// ===== Chat & Messaging =====

// Sync state storage
let nextBatch = null;

// Get joined rooms for the current user
export const getJoinedRooms = async () => {
    return apiFetch('/_matrix/client/v3/joined_rooms');
};

// Get room messages
export const getRoomMessages = async (roomId, from = null, limit = 50) => {
    const params = new URLSearchParams({
        dir: 'b', // backwards
        limit: limit.toString()
    });
    if (from) {
        params.append('from', from);
    }

    return apiFetch(`/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/messages?${params}`);
};

// Send a text message to a room
export const sendMessage = async (roomId, message) => {
    const txnId = Date.now(); // Simple transaction ID
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/send/m.room.message/${txnId}`,
        {
            method: 'PUT',
            body: JSON.stringify({
                msgtype: 'm.text',
                body: message
            })
        }
    );
};

// Join a room (accept invitation)
export const joinRoom = async (roomId) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/join`,
        {
            method: 'POST',
            body: JSON.stringify({})
        }
    );
};

// Leave/decline a room
export const leaveRoom = async (roomId) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/leave`,
        {
            method: 'POST',
            body: JSON.stringify({})
        }
    );
};

// Sync to get latest room state and messages
export const sync = async (since = null, timeout = 30000) => {
    const params = new URLSearchParams({
        timeout: timeout.toString()
    });
    if (since || nextBatch) {
        params.append('since', since || nextBatch);
    }

    const response = await apiFetch(`/_matrix/client/v3/sync?${params}`);
    nextBatch = response.next_batch;
    return response;
};

// Get room state (name, avatar, members, etc.)
export const getRoomState = async (roomId) => {
    return apiFetch(`/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state`);
};

// Get room name
export const getRoomName = async (roomId) => {
    try {
        const response = await apiFetch(
            `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.name`
        );
        return response.name || null;
    } catch {
        return null;
    }
};

// Mark room as read
export const markRoomAsRead = async (roomId, eventId) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/receipt/m.read/${encodeURIComponent(eventId)}`,
        {
            method: 'POST',
            body: JSON.stringify({})
        }
    );
};

// ===== Group Management =====

// Get all rooms (admin)
export const getAllRooms = async (from = 0, limit = 100) => {
    return apiFetch(`/_synapse/admin/v1/rooms?from=${from}&limit=${limit}`);
};

// Invite user to room
export const inviteUserToRoom = async (roomId, userId) => {
    const { userId: sender } = getStoredAuth();

    const adminPayload = {
        user_id: userId
    };

    if (sender) {
        adminPayload.sender = sender;
    }

    try {
        return await apiFetch(
            `/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}/invite`,
            {
                method: 'POST',
                body: JSON.stringify(adminPayload)
            }
        );
    } catch (error) {
        // Older Synapse builds may not expose the admin invite endpoint – fall back to client API
        if (error.status === 404 || error.status === 405) {
            return apiFetch(
                `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/invite`,
                {
                    method: 'POST',
                    body: JSON.stringify({ user_id: userId })
                }
            );
        }

        throw error;
    }
};

// Remove user from room (kick)
export const kickUserFromRoom = async (roomId, userId, reason = 'Removed by admin') => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/kick`,
        {
            method: 'POST',
            body: JSON.stringify({ user_id: userId, reason })
        }
    );
};

// Create a new room
export const createRoom = async (name, topic = '', inviteUsers = []) => {
    return apiFetch(
        '/_matrix/client/v3/createRoom',
        {
            method: 'POST',
            body: JSON.stringify({
                name,
                topic,
                invite: inviteUsers,
                preset: 'private_chat',
                visibility: 'private'
            })
        }
    );
};

// Delete a room (admin)
export const deleteRoom = async (roomId) => {
    return apiFetch(
        `/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}`,
        {
            method: 'DELETE',
            body: JSON.stringify({
                block: false,
                purge: true
            })
        }
    );
};

// Get room details (admin)
export const getRoomDetails = async (roomId) => {
    return apiFetch(`/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}`);
};

// Update room name
export const updateRoomName = async (roomId, name) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.name`,
        {
            method: 'PUT',
            body: JSON.stringify({ name })
        }
    );
};

// Update room topic
export const updateRoomTopic = async (roomId, topic) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.topic`,
        {
            method: 'PUT',
            body: JSON.stringify({ topic })
        }
    );
};

// ===== Activity Logging =====

// Get room events for logging (metadata only)
export const getRoomEventsForLogging = async (roomId, from = null, limit = 100) => {
    const params = new URLSearchParams({
        dir: 'b',
        limit: limit.toString()
    });
    if (from) {
        params.append('from', from);
    }
    return apiFetch(`/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/messages?${params}`);
};

// Get user login history (admin)
export const getUserLoginHistory = async (userId) => {
    return apiFetch(`/_synapse/admin/v2/users/${encodeURIComponent(userId)}/devices`);
};

// Get all recent events across all rooms (for activity monitoring)
export const getRecentActivity = async (since = null) => {
    const params = new URLSearchParams({
        timeout: '0',
        filter: JSON.stringify({
            room: {
                timeline: {
                    limit: 50
                }
            }
        })
    });
    if (since) {
        params.append('since', since);
    }
    return apiFetch(`/_matrix/client/v3/sync?${params}`);
};

// ===== Geofencing =====

// Geofence room IDs
const GEOFENCE_ROOM_ID = '!OXdTZijiBfTwThjoUa:matrix.magickplace.com';
const LOCATION_ROOM_ID = '!ggdEXyTBRgZpceRwNI:matrix.magickplace.com';

// Create geofence (store in room state)
export const createGeofence = async (geofenceData) => {
    // Convert coordinates to strings to avoid Matrix "Bad JSON value: float" error
    const dataToSend = {
        ...geofenceData,
        coordinates: geofenceData.coordinates.map(coord => ({
            lat: coord.lat.toString(),
            lng: coord.lng.toString()
        }))
    };

    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(GEOFENCE_ROOM_ID)}/state/m.geofence/${geofenceData.id}`,
        {
            method: 'PUT',
            body: JSON.stringify(dataToSend)
        }
    );
};

// Get all geofences
export const getGeofences = async () => {
    try {
        const state = await apiFetch(`/_matrix/client/v3/rooms/${encodeURIComponent(GEOFENCE_ROOM_ID)}/state`);
        const geofences = state
            .filter(event => event.type === 'm.geofence')
            .map(event => ({
                id: event.state_key,
                ...event.content,
                // Convert coordinates back to numbers for map display
                coordinates: event.content.coordinates?.map(coord => ({
                    lat: parseFloat(coord.lat),
                    lng: parseFloat(coord.lng)
                })) || []
            }));
        return geofences;
    } catch (error) {
        console.error('Failed to get geofences:', error);
        return [];
    }
};

// Update geofence
export const updateGeofence = async (geofenceId, data) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(GEOFENCE_ROOM_ID)}/state/m.geofence/${geofenceId}`,
        {
            method: 'PUT',
            body: JSON.stringify(data)
        }
    );
};

// Delete geofence (set to empty)
export const deleteGeofence = async (geofenceId) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(GEOFENCE_ROOM_ID)}/state/m.geofence/${geofenceId}`,
        {
            method: 'PUT',
            body: JSON.stringify({})
        }
    );
};

// Get user locations from location room
export const getUserLocations = async () => {
    try {
        const messages = await apiFetch(
            `/_matrix/client/v3/rooms/${encodeURIComponent(LOCATION_ROOM_ID)}/messages?dir=b&limit=100`
        );

        const locationMap = new Map();
        messages.chunk?.forEach(event => {
            if (event.type === 'm.location') {
                const userId = event.sender;
                const existing = locationMap.get(userId);
                if (!existing || event.origin_server_ts > existing.timestamp) {
                    locationMap.set(userId, {
                        userId,
                        latitude: event.content.latitude,
                        longitude: event.content.longitude,
                        timestamp: event.origin_server_ts,
                        insideZones: event.content.inside_zones || [],
                        accuracy: event.content.accuracy
                    });
                }
            }
        });

        return Array.from(locationMap.values());
    } catch (error) {
        console.error('Failed to get user locations:', error);
        return [];
    }
};

// Send location update (for testing from admin dashboard)
export const sendLocationUpdate = async (latitude, longitude, insideZones = []) => {
    return apiFetch(
        `/_matrix/client/v3/rooms/${encodeURIComponent(LOCATION_ROOM_ID)}/send/m.location/${Date.now()}`,
        {
            method: 'PUT',
            body: JSON.stringify({
                geo_uri: `geo:${latitude},${longitude}`,
                latitude,
                longitude,
                accuracy: 10.0,
                timestamp: Date.now(),
                inside_zones: insideZones
            })
        }
    );
};

