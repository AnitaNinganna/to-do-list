# Kanban Board Application

A fully functional Kanban board application with user authentication, drag-and-drop functionality, and persistent data storage using local storage.

## Features

✨ **Core Features:**
- User authentication (Sign Up & Login)
- Three Kanban columns: To Do, In Progress, Done
- Create, read, and delete tasks
- Drag and drop tasks between columns
- Local storage persistence
- Priority levels for tasks (Low, Medium, High)
- Task creator information
- Community tasks feature
- Beautiful, responsive UI with Tailwind CSS

🎨 **UI/UX Features:**
- Modern gradient design
- Smooth animations and transitions
- Responsive design for mobile, tablet, and desktop
- Toast notifications
- Drag visual feedback
- Loading states
- Error handling and validation

🔒 **Authentication:**
- Sign up form with validation
- Login form with authentication
- Session management
- Automatic redirect to login if not authenticated
- Logout functionality

## Tech Stack

- **Frontend:** HTML5, CSS3 (Tailwind CSS), JavaScript (ES6+)
- **Build Tool:** Vite
- **Storage:** Local Storage (Browser)
- **No Backend Required:** Works entirely in the browser

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

## Usage

### Sign Up
1. Go to the sign-up page (index.html)
2. Enter your full name, email, and password
3. Confirm your password
4. Click "Sign Up"
5. You'll be redirected to the login page

### Login
1. Enter your email and password
2. Click "Login"
3. You'll be redirected to your Kanban board

### Using the Kanban Board
1. **Add Tasks:** Type in the input field of any column and click "+ Add Task"
2. **Set Priority:** Select priority level (Low, Medium, High) before adding
3. **Drag & Drop:** Click and drag tasks between columns to change their status
4. **Delete Tasks:** Click the "Delete" button on any task
5. **Logout:** Click the "Logout" button in the top right

## Project Structure

```
├── index.html              # Sign up page
├── login.html              # Login page
├── kanban.html             # Main Kanban board
├── css/
│   └── style.css          # Tailwind styles
├── js/
│   ├── auth.js            # Authentication logic
│   ├── kanban.js          # Kanban board logic
│   ├── drag-drop.js       # Drag and drop functionality
│   └── ui-renderer.js     # UI rendering logic
├── package.json           # Dependencies
├── tailwind.config.js     # Tailwind configuration
├── vite.config.js         # Vite configuration
└── postcss.config.js      # PostCSS configuration
```

## Data Persistence

All data is automatically saved to the browser's local storage:
- User accounts are stored in `kanban_users`
- Tasks are stored in `kanban_tasks`
- Current session is stored in `currentUser`

## Browser Support

Works on all modern browsers that support:
- ES6 JavaScript
- Local Storage
- CSS Grid and Flexbox
- Drag and Drop API

## Future Enhancements

- Backend API integration
- User profiles and customization
- Shared boards with multiple users
- Task due dates and deadlines
- Task filtering and search
- Dark mode
- Keyboard shortcuts

## License

MIT

## Author

Created with ❤️ for better task management
