import { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Trash2,
  UserPlus,
  UserMinus,
  Edit2,
  Search,
  Loader2,
} from "lucide-react";
import Header from "../components/Layout/Header";
import { toast } from "sonner";
import {
  getAllRooms,
  getRoomMembers,
  inviteUserToRoom,
  kickUserFromRoom,
  createRoom,
  deleteRoom,
  updateRoomName,
  updateRoomTopic,
  getUsers,
  formatUserId,
  getAvatarInitials,
} from "../api/matrixApi";

const Groups = () => {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Create room form
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomTopic, setNewRoomTopic] = useState("");

  // Edit room form
  const [editRoomName, setEditRoomName] = useState("");
  const [editRoomTopic, setEditRoomTopic] = useState("");
  const [roomToDelete, setRoomToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [memberToRemove, setMemberToRemove] = useState(null);
  const [showRemoveMemberModal, setShowRemoveMemberModal] = useState(false);

  useEffect(() => {
    fetchRooms();
    fetchAllUsers();
  }, []);

  const fetchRooms = async () => {
    try {
      const data = await getAllRooms(0, 1000);
      setRooms(data.rooms || []);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const data = await getUsers(0, 1000);
      setAllUsers(data.users || []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const fetchRoomMembers = async (roomId) => {
    try {
      const data = await getRoomMembers(roomId);
      setMembers(data?.chunk || []);
    } catch (error) {
      console.error("Failed to fetch room members:", error);
      setMembers([]);
    }
  };

  const handleSelectRoom = async (room) => {
    setSelectedRoom(room);
    await fetchRoomMembers(room.room_id);
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    try {
      await createRoom(newRoomName, newRoomTopic);
      setShowCreateModal(false);
      setNewRoomName("");
      setNewRoomTopic("");
      await fetchRooms();
      toast.success("Room created successfully!");
    } catch (error) {
      toast.error("Failed to create room: " + error.message);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    try {
      await deleteRoom(roomId);
      setSelectedRoom(null);
      await fetchRooms();
      toast.success("Room deleted successfully");
    } catch (error) {
      toast.error("Failed to delete room: " + error.message);
    }
  };

  const handleAddMember = async (userId) => {
    if (!selectedRoom) return;
    try {
      await inviteUserToRoom(selectedRoom.room_id, userId);
      await fetchRoomMembers(selectedRoom.room_id);
      setShowAddMemberModal(false);
      toast.success("User invited succeessfully");
    } catch (error) {
      toast.error("Failed to invite user:", error.message);
    }
  };

  const handleRemoveMember = async () => {
    if (!selectedRoom || !memberToRemove) return;

    try {
      await kickUserFromRoom(selectedRoom.room_id, memberToRemove);
      await fetchRoomMembers(selectedRoom.room_id);
      toast.success("User removed successfully!");
    } catch (error) {
      toast.error("Failed to remove user: " + error.message);
    } finally {
      setMemberToRemove(null);
    }
  };

  const handleEditRoom = async (e) => {
    e.preventDefault();
    if (!selectedRoom) return;

    try {
      if (editRoomName !== selectedRoom.name) {
        await updateRoomName(selectedRoom.room_id, editRoomName);
      }
      if (editRoomTopic !== (selectedRoom.topic || "")) {
        await updateRoomTopic(selectedRoom.room_id, editRoomTopic);
      }
      setShowEditModal(false);
      await fetchRooms();
      alert("Room updated successfully!");
    } catch (error) {
      alert("Failed to update room: " + error.message);
    }
  };

  const openDeleteRoomModal = () => {
    if (!selectedRoom) return;
    setRoomToDelete(selectedRoom.room_id);
    setShowDeleteModal(true);
  };

  const closeDeleteRoomModal = () => {
    setShowDeleteModal(false);
    setRoomToDelete(null);
  };

  const confirmDeleteRoom = async () => {
    if (!roomToDelete) return;
    await handleDeleteRoom(roomToDelete);
    closeDeleteRoomModal();
  };

  const openRemoveMemberModal = (memberId) => {
    setMemberToRemove(memberId);
    setShowRemoveMemberModal(true);
  };

  const closeRemoveMemberModal = () => {
    setShowRemoveMemberModal(false);
    setMemberToRemove(null);
  };

  const confirmRemoveMember = async () => {
    await handleRemoveMember();
    closeRemoveMemberModal();
  };

  const openEditModal = () => {
    setEditRoomName(selectedRoom?.name || "");
    setEditRoomTopic(selectedRoom?.topic || "");
    setShowEditModal(true);
  };

  const filteredRooms = rooms.filter((room) =>
    (room.name || room.room_id).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableUsers = (allUsers || []).filter(
    (user) => !(members || []).some((member) => member.state_key === user.name)
  );

  return (
    <>
      <Header
        title="Group Management"
        subtitle="Manage rooms, members, and permissions"
        onRefresh={fetchRooms}
      />

      <div className="page-content">
        <div className="groups-container">
          {/* Rooms List */}
          <div className="rooms-panel">
            <div className="panel-header">
              <h3>
                <Users size={18} /> Rooms ({filteredRooms.length})
              </h3>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus size={16} />
                Create Room
              </button>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search rooms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {loading ? (
              <div className="loading-state">
                <Loader2 size={24} className="animate-spin" />
                <p>Loading rooms...</p>
              </div>
            ) : (
              <div className="rooms-list">
                {filteredRooms.map((room) => (
                  <div
                    key={room.room_id}
                    className={`room-card ${
                      selectedRoom?.room_id === room.room_id ? "active" : ""
                    }`}
                    onClick={() => handleSelectRoom(room)}
                  >
                    <div className="room-avatar">
                      {getAvatarInitials(
                        room.name || room.room_id,
                        room.room_id
                      )}
                    </div>
                    <div className="room-info">
                      <div className="room-name">
                        {room.name || "Unnamed Room"}
                      </div>
                      <div className="room-meta">
                        {room.joined_members} members •{" "}
                        {room.room_id.substring(0, 20)}...
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Room Details */}
          <div className="details-panel">
            {!selectedRoom ? (
              <div className="empty-state">
                <Users size={48} />
                <h3>Select a room</h3>
                <p>Choose a room from the list to manage members</p>
              </div>
            ) : (
              <>
                <div className="panel-header">
                  <div>
                    <h3>{selectedRoom.name || "Unnamed Room"}</h3>
                    <p className="room-id">{selectedRoom.room_id}</p>
                  </div>
                  <div className="actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={openEditModal}
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={openDeleteRoomModal}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="members-section">
                  <div className="section-header">
                    <h4>Members ({members.length})</h4>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowAddMemberModal(true)}
                    >
                      <UserPlus size={16} />
                      Add Member
                    </button>
                  </div>

                  <div className="members-list">
                    {members.map((member) => (
                      <div key={member.state_key} className="member-card">
                        <div className="member-avatar">
                          {getAvatarInitials(
                            member.state_key,
                            member.state_key
                          )}
                        </div>
                        <div className="member-info">
                          <div className="member-name">
                            {formatUserId(member.state_key)}
                          </div>
                          <div className="member-id">{member.state_key}</div>
                        </div>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => openRemoveMemberModal(member.state_key)}
                        >
                          <UserMinus size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Room</h2>
            <form onSubmit={handleCreateRoom}>
              <div className="form-group">
                <label>Room Name *</label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  required
                  placeholder="Enter room name"
                />
              </div>
              <div className="form-group">
                <label>Topic (Optional)</label>
                <input
                  type="text"
                  value={newRoomTopic}
                  onChange={(e) => setNewRoomTopic(e.target.value)}
                  placeholder="Enter room topic"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="modal-overlay" onClick={closeDeleteRoomModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Delete Room</h2>
            <p>
              Are you sure you want to permanently delete this room? This action
              cannot be undone.
            </p>
            <p className="room-id">{roomToDelete}</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeDeleteRoomModal}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDeleteRoom}>
                Delete Room
              </button>
            </div>
          </div>
        </div>
      )}

      {showRemoveMemberModal && (
        <div className="modal-overlay" onClick={closeRemoveMemberModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Remove Member</h2>
            <p>
              This will remove <strong>{formatUserId(memberToRemove || "")}</strong> from
              the room.
            </p>
            <p className="room-id">{memberToRemove}</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeRemoveMemberModal}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmRemoveMember}>
                Remove Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showAddMemberModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddMemberModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Member to {selectedRoom?.name}</h2>
            <div className="users-list">
              {availableUsers.map((user) => (
                <div
                  key={user.name}
                  className="user-card"
                  onClick={() => handleAddMember(user.name)}
                >
                  <div className="user-avatar">
                    {getAvatarInitials(user.name, user.name)}
                  </div>
                  <div className="user-info">
                    <div className="user-name">{formatUserId(user.name)}</div>
                    <div className="user-id">{user.name}</div>
                  </div>
                  <UserPlus size={18} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Room Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Room</h2>
            <form onSubmit={handleEditRoom}>
              <div className="form-group">
                <label>Room Name</label>
                <input
                  type="text"
                  value={editRoomName}
                  onChange={(e) => setEditRoomName(e.target.value)}
                  placeholder="Enter room name"
                />
              </div>
              <div className="form-group">
                <label>Topic</label>
                <input
                  type="text"
                  value={editRoomTopic}
                  onChange={(e) => setEditRoomTopic(e.target.value)}
                  placeholder="Enter room topic"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
                .groups-container {
                    display: grid;
                    grid-template-columns: 400px 1fr;
                    gap: var(--spacing-lg);
                    height: calc(100vh - 180px);
                }

                .rooms-panel, .details-panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .panel-header {
                    padding: var(--spacing-md);
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: var(--bg-input);
                }

                .panel-header h3 {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    margin: 0;
                    font-size: var(--font-size-md);
                }

                .panel-header .actions {
                    display: flex;
                    gap: var(--spacing-sm);
                }

                .room-id {
                    font-size: var(--font-size-xs);
                    color: var(--text-muted);
                    font-family: monospace;
                    margin: 4px 0 0 0;
                }

                .search-box {
                    padding: var(--spacing-md);
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                }

                .search-box input {
                    flex: 1;
                    border: none;
                    background: transparent;
                    outline: none;
                    color: var(--text-primary);
                }

                .rooms-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: var(--spacing-sm);
                }

                .room-card {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    padding: var(--spacing-md);
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: background var(--transition-fast);
                    margin-bottom: var(--spacing-xs);
                }

                .room-card:hover {
                    background: var(--bg-card-hover);
                }

                .room-card.active {
                    background: var(--primary-glow);
                    border-left: 3px solid var(--primary);
                }

                .room-avatar, .member-avatar, .user-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: var(--primary);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 600;
                    font-size: var(--font-size-sm);
                    flex-shrink: 0;
                }

                .room-info, .member-info, .user-info {
                    flex: 1;
                    min-width: 0;
                }

                .room-name, .member-name, .user-name {
                    font-weight: 500;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .room-meta, .member-id, .user-id {
                    font-size: var(--font-size-xs);
                    color: var(--text-muted);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    color: var(--text-muted);
                    gap: var(--spacing-md);
                }

                .empty-state h3 {
                    margin: 0;
                    color: var(--text-secondary);
                }

                .members-section {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .section-header {
                    padding: var(--spacing-md);
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .section-header h4 {
                    margin: 0;
                    font-size: var(--font-size-md);
                }

                .members-list, .users-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: var(--spacing-md);
                }

                .member-card, .user-card {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    padding: var(--spacing-md);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    margin-bottom: var(--spacing-sm);
                    transition: all var(--transition-fast);
                }

                .user-card {
                    cursor: pointer;
                }

                .user-card:hover {
                    background: var(--bg-card-hover);
                    border-color: var(--primary);
                }

                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }

                .modal {
                    background: var(--bg-card);
                    border-radius: var(--radius-lg);
                    padding: var(--spacing-xl);
                    max-width: 500px;
                    width: 90%;
                    max-height: 80vh;
                    overflow-y: auto;
                }

                .modal h2 {
                    margin: 0 0 var(--spacing-lg) 0;
                }

                .form-group {
                    margin-bottom: var(--spacing-md);
                }

                .form-group label {
                    display: block;
                    margin-bottom: var(--spacing-xs);
                    font-weight: 500;
                    color: var(--text-secondary);
                }

                .form-group input {
                    width: 100%;
                    padding: var(--spacing-sm);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background: var(--bg-input);
                    color: var(--text-primary);
                }

                .modal-actions {
                    display: flex;
                    gap: var(--spacing-sm);
                    justify-content: flex-end;
                    margin-top: var(--spacing-lg);
                }

                .loading-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: var(--spacing-xl);
                    color: var(--text-muted);
                    gap: var(--spacing-sm);
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
    </>
  );
};

export default Groups;
