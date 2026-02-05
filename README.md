# CV Generator Application

A full-stack web application for creating and managing CVs with PDF export functionality.

## Tech Stack
- **Frontend**: Angular 17 with Reactive Forms
- **Backend**: Node.js with Express
- **Database**: MySQL
- **PDF Generation**: Puppeteer + Handlebars

## Features
- ✅ User registration with CV details
- ✅ Form validation for required fields
- ✅ Multiple work experience entries
- ✅ Multiple education entries
- ✅ Skills management
- ✅ User listing with pagination-ready structure
- ✅ Edit existing users
- ✅ Professional PDF generation
- ✅ RESTful API with error handling
- ✅ Responsive design

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- Angular CLI (`npm install -g @angular/cli`)

### Database Setup
1. Install and start MySQL server
2. Run the database setup script:
   ```sql
   mysql -u root -p < database/setup.sql
   ```
3. Update database credentials in `backend/server.js` if needed

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Server runs on http://localhost:3000

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   ng serve
   ```
   Application runs on http://localhost:4200

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `GET /api/users/:id/pdf` - Generate PDF for user

## Database Schema

### Users Table
- `id` (Primary Key)
- `name` (Required)
- `email` (Required, Unique)
- `phone` (Required)
- `professional_summary`
- `created_at`

### Work Experience Table
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `company`
- `position`
- `start_date`
- `end_date`
- `description`

### Education Table
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `institution`
- `degree`
- `start_date`
- `end_date`

### Skills Table
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `skill_name`

## Usage

1. **Add Users**: Click "Add User" to create new CV entries
2. **View Users**: Main page displays all users in a table
3. **Edit Users**: Click "Edit" button to modify existing entries
4. **Generate PDF**: Click "Generate CV" to download professional PDF

## Development Notes

### Form Validation
- Required fields: Name, Email, Phone
- Email format validation
- Dynamic form arrays for work experience, education, and skills

### Error Handling
- Frontend: Form validation with error messages
- Backend: HTTP status codes and error responses
- Database: Foreign key constraints and cascading deletes

### PDF Generation
- Professional layout with sections
- Responsive design for different content lengths
- Automatic filename generation

## Production Deployment

1. Build Angular app: `ng build --prod`
2. Serve static files from Express
3. Configure environment variables for database
4. Set up SSL certificates
5. Use process manager like PM2 for Node.js

## Security Considerations

- Input validation on both frontend and backend
- SQL injection prevention with parameterized queries
- CORS configuration for cross-origin requests
- Environment variables for sensitive data

## Future Enhancements

- User authentication system
- File upload for profile pictures
- Multiple CV templates
- Email functionality
- Advanced search and filtering
- Pagination implementation
- Role-based access control