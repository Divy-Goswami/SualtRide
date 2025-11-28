# SaultRide - Ride Sharing Platform

A modern ride-sharing website for people living in Sault Ste. Marie, Ontario. Connect with local drivers and passengers to share rides, save money, and reduce your carbon footprint.

## Features

- 🚗 **Post Rides**: Easily create ride listings with route, date, time, and pricing
- 🔍 **Search Rides**: Find rides matching your route and schedule with advanced filters
- 📅 **Dashboard**: Manage your posted rides and booked rides in one place
- 👤 **User Profiles**: Customize your profile and track your ride statistics
- 💳 **Booking System**: Simple and intuitive ride booking interface
- 🗺️ **Interactive Maps**: View ride routes on maps with location selection
- 📍 **Real-time Location Tracking**: Track your location during active rides
- 🌤️ **Weather Integration**: See weather conditions at ride locations
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Tech Stack

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Leaflet & React-Leaflet** - Interactive maps
- **Lucide React** - Beautiful icon library
- **date-fns** - Date formatting utilities

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **File-based storage** - JSON files (easily upgradeable to database)
- **OpenWeatherMap API** - Weather data integration

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenWeatherMap API key (optional, for weather features)

### Installation

1. Clone the repository or navigate to the project directory

2. Install frontend dependencies:
```bash
npm install
```

3. Install backend dependencies:
```bash
cd backend
npm install
cd ..
```

4. **Configure environment variables:**

   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_WEATHER_API_KEY=your-openweathermap-api-key-here
   ```

   Create a `.env` file in the `backend` directory:
   ```env
   PORT=3001
   JWT_SECRET=saultride-secret-key-change-in-production
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   WEATHER_API_KEY=your-openweathermap-api-key-here
   ```

   **Getting a Weather API Key:**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - Get your free API key
   - Add it to both `.env` files

### Running the Application

**You need to run both the frontend and backend:**

1. **Start the backend server** (in one terminal):
```bash
cd backend
npm run dev
```
The backend will run on `http://localhost:3001`

2. **Start the frontend** (in another terminal):
```bash
npm run dev
```
The frontend will be available at `http://localhost:5173`

The frontend is configured to proxy API requests to the backend automatically.

## Key Features Explained

### Maps & Location Services
- **Interactive Maps**: Use Leaflet maps to visualize ride routes
- **Location Picker**: Click on maps to select origin and destination points
- **Current Location**: Get your current location with one click
- **Real-time Tracking**: Track your location during active rides

### Weather Service
- **Real-time Weather**: See current weather conditions at ride locations
- **Weather Details**: Temperature, humidity, wind speed, and visibility
- **Route Planning**: Plan your ride based on weather conditions

## Project Structure

```
saultride/
├── src/
│   ├── components/      # Reusable components
│   │   ├── Layout.tsx   # Main navigation layout
│   │   ├── Map.tsx      # Map component with location tracking
│   │   └── WeatherWidget.tsx  # Weather display component
│   ├── pages/           # Page components
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── Dashboard.tsx
│   │   ├── PostRide.tsx
│   │   ├── SearchRides.tsx
│   │   ├── RideDetails.tsx
│   │   ├── Profile.tsx
│   │   └── LiveTracking.tsx  # Real-time location tracking
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   │   ├── api.ts       # API client
│   │   └── weather.ts   # Weather service
│   ├── App.tsx          # Main app component with routing
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles and Tailwind imports
├── backend/
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   ├── rides.js
│   │   ├── bookings.js
│   │   ├── users.js
│   │   └── weather.js   # Weather API proxy
│   ├── middleware/      # Express middleware
│   ├── utils/           # Utility functions
│   └── server.js        # Express server
├── index.html           # HTML template
├── package.json         # Frontend dependencies
└── README.md
```

## Usage

### Posting a Ride with Map

1. Navigate to "Post Ride"
2. Enter origin and destination (or click "Select on Map" buttons)
3. Click on the map to select precise locations
4. Or use the current location button for quick selection
5. Fill in other ride details and submit

### Viewing Ride Routes

- Ride details pages show interactive maps with route markers
- Weather information is displayed for the origin location
- Real-time tracking available for active rides

### Real-time Location Tracking

1. Navigate to a ride details page
2. Click "Start Tracking" (or visit `/ride/:id/track`)
3. Allow location access when prompted
4. Your location will be tracked and displayed on the map
5. Distance to destination is calculated in real-time

## API Endpoints

See `backend/README.md` for complete API documentation.

## Data Storage

Currently, the application uses JSON files stored in `backend/data/`:
- `users.json` - User accounts
- `rides.json` - Ride listings
- `bookings.json` - Booking records

**Note**: This is for demonstration purposes. In a production environment, you would connect to a backend API and database.

## Browser Compatibility

- **Location Services**: Requires HTTPS or localhost for geolocation API
- **Maps**: Works in all modern browsers
- **Weather**: Requires API key configuration

## Future Enhancements

- Database integration (PostgreSQL, MongoDB, etc.)
- Real-time notifications (WebSockets)
- Payment processing
- Rating and review system
- Enhanced map features (route optimization, traffic data)
- Push notifications
- Email verification
- Password reset functionality

## License

This project is open source and available for use in Sault Ste. Marie, Ontario.

## Contributing

Contributions are welcome! Please feel free to submit a pull request.

---

Built with ❤️ for the Sault Ste. Marie community
