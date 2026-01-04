# JJAWAN Admin Dashboard

A modern, feature-rich admin dashboard for managing Matrix Synapse servers with real-time monitoring, user management, geofencing, and emergency alert capabilities.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/react-18.2.0-61dafb.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🚀 Overview

JJAWAN Admin Dashboard is a comprehensive web-based administration panel designed for Matrix Synapse homeservers. It provides administrators with powerful tools to manage users, monitor presence, handle emergency alerts, track geofencing zones, and oversee communication channels - all through an intuitive, modern interface.

## ✨ Key Features

### 📊 Dashboard & Monitoring
- **Real-time Statistics**: Live user counts, online presence, and activity metrics
- **Security Alerts**: Comprehensive alert system with severity levels (High, Medium, Low)
- **Activity Feed**: Real-time monitoring of suspicious activities and system events
- **Auto-refresh**: Automatic data updates every 30 seconds

### 👥 User Management
- **Complete CRUD Operations**: Create, view, update, and deactivate users
- **Admin Controls**: Promote/demote admin privileges
- **Password Management**: Reset user passwords with device logout options
- **User Search**: Quick search and filter functionality
- **Bulk Operations**: Manage multiple users efficiently

### 💬 Chat & Messaging
- **Real-time Chat Interface**: Send and receive messages instantly
- **Room Management**: View all joined rooms and conversations
- **Message History**: Browse complete conversation history
- **Room Invitations**: Accept or decline room invitations
- **Unread Indicators**: Track unread messages across rooms

### 👥 Group Management
- **Room Creation**: Create new chat rooms with custom settings
- **Member Management**: Add/remove users from rooms
- **Room Details**: View room information, topics, and member lists
- **Invitation System**: Invite users to specific rooms
- **Room Deletion**: Remove rooms with admin privileges

### 🗺️ Geofencing
- **Interactive Map**: Google Maps integration for zone visualization
- **Zone Creation**: Draw custom geofence boundaries
- **Zone Management**: Edit, delete, and monitor geofence zones
- **User Location Tracking**: Real-time user location monitoring
- **Zone Alerts**: Track users entering/exiting defined zones

### 🚨 Emergency Alerts
- **Multi-severity Alerts**: Emergency, Warning, and Info levels
- **Broadcast System**: Send alerts to all users instantly
- **Alert History**: View previously sent alerts
- **Custom Messages**: Compose detailed alert messages
- **Priority Routing**: Different alert rooms based on severity

### 📝 Activity Logs
- **Comprehensive Logging**: Track all system activities
- **User Actions**: Monitor user login, logout, and activities
- **Message Tracking**: Log message events across rooms
- **Search & Filter**: Find specific events quickly
- **Export Capabilities**: Export logs for analysis

### 📡 Presence Monitor
- **Real-time Status**: Track online/offline user status
- **Presence History**: View user presence over time
- **Bulk Presence Check**: Monitor all users simultaneously
- **Status Indicators**: Visual online/offline indicators

### 🏠 Room Management
- **Room Overview**: View all server rooms
- **Member Lists**: See room participants
- **Room Statistics**: Member counts and activity metrics
- **Room Details**: Access comprehensive room information

## 🛠️ Technology Stack

### Frontend
- **React 18.2** - Modern UI library
- **React Router DOM 6.20** - Client-side routing
- **Lucide React** - Beautiful icon library
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **Vite 5.0** - Lightning-fast build tool

### UI Components
- **Radix UI** - Accessible component primitives
- **shadcn/ui** - Re-usable component library
- **Class Variance Authority** - Component variants
- **Tailwind Merge** - Utility class merging

### Maps & Geolocation
- **@react-google-maps/api** - Google Maps integration
- **Geofencing API** - Custom geofence management

### Backend Integration
- **Matrix Synapse Admin API** - Server administration
- **Matrix Client API** - Real-time messaging
- **RESTful API** - Standard HTTP communication

## 📋 Prerequisites

- **Node.js** 16.x or higher
- **npm** or **yarn** package manager
- **Matrix Synapse Server** (configured and running)
- **Google Maps API Key** (for geofencing features)

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd admin-dashboard
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Matrix Server
Edit `src/api/matrixApi.js` to configure your Matrix server:

```javascript
// Update these values
const MATRIX_SERVER = 'https://your-matrix-server.com';
const SERVER_NAME = 'your-matrix-server.com';

// Configure alert room IDs
const ALERT_ROOMS = {
    emergency: '!your-emergency-room-id:server.com',
    warning: '!your-warning-room-id:server.com',
    info: '!your-info-room-id:server.com'
};

// Configure geofencing room IDs
const GEOFENCE_ROOM_ID = '!your-geofence-room-id:server.com';
const LOCATION_ROOM_ID = '!your-location-room-id:server.com';
```

### 4. Configure Google Maps (Optional)
For geofencing features, add your Google Maps API key in the Geofencing component.

### 5. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🎯 Demo Mode

For demonstration purposes without a backend server, the application includes a **Demo Mode**:

```bash
# The authentication has been disabled for demo purposes
# Simply run the dev server and access the dashboard directly
npm run dev
```

**Demo Mode Features:**
- ✅ No login required
- ✅ Direct access to all pages
- ✅ Full UI demonstration
- ✅ Static demo data
- ❌ No real backend connection

See `DEMO_MODE_CHANGES.md` for details on demo mode configuration.

## 📦 Build for Production

```bash
# Create optimized production build
npm run build

# Preview production build
npm run preview
```

The build output will be in the `dist/` directory.

## 🔐 Authentication

The application uses Matrix's native authentication system:

1. **Login**: Users authenticate with Matrix credentials
2. **Session Management**: Access tokens stored in sessionStorage
3. **Auto-logout**: Sessions expire on browser close
4. **Admin Verification**: Admin privileges checked via Matrix API

**Default Admin Account:**
- Username: `admin` (or your Matrix admin user)
- Password: Your Matrix admin password

## 📱 Features by Page

### Dashboard (`/`)
- User statistics overview
- Online presence monitoring
- Security alerts feed
- Real-time activity updates

### Users (`/users`)
- User list with search
- Create new users
- Edit user details
- Reset passwords
- Deactivate accounts
- Admin privilege management

### Chat (`/chat`)
- Room list with unread counts
- Real-time messaging
- Message history
- Room invitations
- Leave/join rooms

### Groups (`/groups`)
- All rooms overview
- Create new rooms
- Manage room members
- Invite users
- Delete rooms

### Geofencing (`/geofencing`)
- Interactive map view
- Create geofence zones
- Edit zone boundaries
- Monitor user locations
- Zone entry/exit tracking

### Alerts (`/alerts`)
- Send emergency broadcasts
- Alert severity levels
- Alert history
- Custom alert messages

### Presence (`/presence`)
- Real-time user status
- Online/offline indicators
- Bulk presence checks

### Rooms (`/rooms`)
- Server-wide room list
- Room member counts
- Room details

### Logs (`/logs`)
- Activity monitoring
- Event logging
- Search and filter
- Export capabilities

## 🎨 UI/UX Features

- **Dark Mode**: Modern dark theme optimized for extended use
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Polished transitions and interactions
- **Loading States**: Clear feedback during data fetching
- **Error Handling**: User-friendly error messages
- **Accessibility**: ARIA labels and keyboard navigation
- **Real-time Updates**: Auto-refresh for live data

## 🔧 Configuration Files

### `vite.config.js`
Vite build configuration with React plugin and path aliases.

### `tailwind.config.js`
Tailwind CSS configuration with custom theme and plugins.

### `components.json`
shadcn/ui component configuration.

### `jsconfig.json`
JavaScript path aliases for cleaner imports.

## 📂 Project Structure

```
admin-dashboard/
├── src/
│   ├── api/
│   │   └── matrixApi.js          # Matrix API integration
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── Header.jsx        # Page header component
│   │   │   └── Sidebar.jsx       # Navigation sidebar
│   │   └── ui/                   # shadcn/ui components
│   ├── pages/
│   │   ├── Dashboard.jsx         # Main dashboard
│   │   ├── Users.jsx             # User management
│   │   ├── Chat.jsx              # Chat interface
│   │   ├── Groups.jsx            # Group management
│   │   ├── Geofencing.jsx        # Geofencing system
│   │   ├── Alerts.jsx            # Emergency alerts
│   │   ├── Presence.jsx          # Presence monitoring
│   │   ├── Rooms.jsx             # Room management
│   │   ├── Logs.jsx              # Activity logs
│   │   └── Login.jsx             # Login page
│   ├── context/
│   │   └── AuthContext.jsx       # Authentication context
│   ├── lib/
│   │   └── utils.js              # Utility functions
│   ├── App.jsx                   # Main app component
│   ├── main.jsx                  # App entry point
│   └── index.css                 # Global styles
├── public/                       # Static assets
├── package.json                  # Dependencies
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind configuration
└── README.md                    # This file
```

## 🔌 API Integration

The application integrates with two Matrix APIs:

### 1. Synapse Admin API
Used for administrative operations:
- User management (CRUD)
- Room administration
- Server statistics
- User deactivation

**Base Path:** `/_synapse/admin/v1/` and `/_synapse/admin/v2/`

### 2. Matrix Client API
Used for real-time features:
- Authentication
- Messaging
- Presence
- Room operations
- Sync

**Base Path:** `/_matrix/client/v3/`

## 🛡️ Security Considerations

- **Authentication Required**: All API calls require valid access tokens
- **Admin Privileges**: Sensitive operations require admin rights
- **Session Storage**: Tokens stored in sessionStorage (cleared on close)
- **HTTPS Recommended**: Use HTTPS in production
- **CORS Configuration**: Ensure Matrix server allows dashboard origin

## 🐛 Troubleshooting

### Cannot Connect to Matrix Server
- Verify `MATRIX_SERVER` URL in `matrixApi.js`
- Check Matrix server is running and accessible
- Ensure CORS is configured on Matrix server

### Login Fails
- Verify username format: `@username:server.com`
- Check Matrix server `server_name` matches configuration
- Ensure user exists and has correct password

### Geofencing Not Working
- Verify Google Maps API key is configured
- Check geofence room IDs are correct
- Ensure location room exists

### Alerts Not Sending
- Verify alert room IDs in configuration
- Ensure rooms exist and user has permissions
- Check user is joined to alert rooms

## 📊 Performance

- **Initial Load**: ~2-3 seconds
- **Page Navigation**: Instant (client-side routing)
- **API Response**: Depends on Matrix server
- **Auto-refresh**: 30-second intervals
- **Bundle Size**: ~500KB (gzipped)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **Matrix.org** - For the Matrix protocol and Synapse server
- **Radix UI** - For accessible component primitives
- **shadcn/ui** - For beautiful component designs
- **Lucide** - For the icon library
- **Tailwind CSS** - For the utility-first CSS framework

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact the development team
- Check Matrix documentation: https://matrix.org/docs/

## 🗺️ Roadmap

- [ ] Advanced analytics dashboard
- [ ] User activity heatmaps
- [ ] Export/import user data
- [ ] Custom alert templates
- [ ] Mobile app integration
- [ ] Multi-language support
- [ ] Dark/light theme toggle
- [ ] Advanced search filters
- [ ] Webhook integrations
- [ ] Audit log exports

---

**Built with ❤️ for secure communication management**
