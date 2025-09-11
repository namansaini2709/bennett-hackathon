# Civic Reporter - Jharkhand Civic Issue Reporting System

A comprehensive mobile-first platform that empowers citizens of Jharkhand to report civic issues and enables municipal staff to manage and resolve them efficiently.

## 🎯 Project Overview

**Civic Reporter** is a full-stack application consisting of:
- **React Native Mobile App** for citizens to report issues
- **Node.js Backend API** for data management and authentication
- **Web Admin Dashboard** for municipal staff (coming soon)

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Media Storage**: Cloudinary
- **Security**: Helmet, CORS, Rate Limiting

### Mobile App
- **Framework**: React Native with Expo
- **Navigation**: React Navigation v6
- **State Management**: Context API with hooks
- **Storage**: AsyncStorage
- **Camera/Location**: Expo Camera & Location APIs
- **HTTP Client**: Axios

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g @expo/cli`)
- Cloudinary account (for media uploads)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd civic-backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env file with your configuration
```

4. Start MongoDB (if running locally)

5. Start the development server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd civic-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env file with your configuration
```

4. Start the development server:
```bash
npm start
```

5. Run on your device or simulator:
- **iOS**: `npm run ios`
- **Android**: `npm run android`
- **Web**: `npm run web`

## 📱 Key Features

### For Citizens
- 📸 **Report Issues**: Capture photos/videos with GPS location
- 📍 **Auto-location**: Automatic GPS tagging and address detection
- 📊 **Track Progress**: Real-time status updates on reported issues
- 🌐 **Multilingual**: Support for Hindi, English, and local languages
- 📴 **Offline Mode**: Save reports offline and sync when connected

### For Municipal Staff
- 🏛️ **Dashboard**: Overview of all reported issues
- 📋 **Manage Reports**: Assign, update status, and add comments
- 👥 **Role-based Access**: Different permissions for staff, supervisors, and admins
- 📈 **Analytics**: Track resolution times and issue patterns
- 🗺️ **Map View**: Geographic visualization of reported issues

## 🏗️ Project Structure

```
civic-backend/
├── controllers/          # Route controllers
├── models/              # MongoDB models
├── routes/              # API routes
├── middleware/          # Authentication & validation
├── utils/               # Utility functions
├── server.js            # Main server file
└── package.json

civic-frontend/
├── components/          # Reusable UI components
├── screens/            # App screens
│   ├── auth/           # Authentication screens
│   ├── main/           # Main app screens
│   └── staff/          # Staff-only screens
├── navigation/         # Navigation configuration
├── hooks/              # Custom React hooks
├── constants/          # App constants & themes
├── config/             # API configuration
├── services/           # External service integrations
├── utils/              # Utility functions
└── App.js              # Main app component
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Citizen login
- `POST /api/auth/staff-login` - Staff login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Reports
- `POST /api/reports` - Create new report
- `GET /api/reports` - Get reports (with filters)
- `GET /api/reports/:id` - Get specific report
- `PATCH /api/reports/:id` - Update report status
- `POST /api/reports/:id/comments` - Add comment

### Users (Admin)
- `GET /api/users` - Get all users
- `POST /api/users/staff` - Create staff user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🌍 Environment Configuration

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/civic-reporting
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend (.env)
```env
API_BASE_URL=http://localhost:5000/api
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

## 🗂️ Database Schema

### User Model
- Basic info: name, phone, email, language
- Location: address, city, state, coordinates
- Roles: citizen, staff, supervisor, admin

### Report Model
- Content: title, description, category, priority
- Location: GPS coordinates, address
- Status: submitted → acknowledged → assigned → resolved
- Media: photos, videos, documents
- Comments: threaded conversation system

### Media Model
- File info: type, size, duration
- Storage: Cloudinary URLs and metadata
- Processing status and thumbnails

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- Role-based access control
- Secure file upload validation

## 🚦 Current Status

✅ **Completed**:
- Backend API with full CRUD operations
- User authentication and authorization
- Report management system
- Media upload with Cloudinary
- React Native app structure
- Authentication screens
- Report creation with camera/GPS
- Navigation system

🚧 **In Progress**:
- Offline storage and sync
- Web admin dashboard
- Push notifications

📋 **Planned**:
- Advanced analytics
- ML-based issue categorization
- SMS/WhatsApp integration
- Government system integration

## 🧪 Testing

### Backend Testing
```bash
cd civic-backend
npm test
```

### Frontend Testing
```bash
cd civic-frontend
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set production environment variables
2. Deploy to services like Heroku, Railway, or DigitalOcean
3. Configure MongoDB Atlas for production database

### Frontend Deployment
1. Build for production: `expo build`
2. Deploy to app stores or web hosting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Support

For support, email civic-reporter@jharkhand.gov.in or create an issue in the GitHub repository.

## 🙏 Acknowledgments

- Government of Jharkhand for the initiative
- Citizens of Jharkhand for their feedback and testing
- Open source community for the amazing tools and libraries

---

**Made with ❤️ for the citizens of Jharkhand**