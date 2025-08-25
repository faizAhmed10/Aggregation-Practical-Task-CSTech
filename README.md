# Excel Data Dashboard

A full-stack web application for uploading, processing, and analyzing Excel data with advanced filtering and real-time statistics.

## Features

### 📊 Data Management
- **Excel File Upload**: Drag-and-drop interface for uploading Excel files
- **Data Processing**: Automatic extraction and processing of Excel data
- **Data Validation**: Built-in validation for data integrity
- **Bulk Operations**: Delete all data with confirmation dialog

### 🔍 Advanced Filtering
- **Multi-field Filtering**: Filter by Category, Branch, Supplier, and Article Number
- **Real-time Updates**: Instant data refresh when filters change
- **Filter Combinations**: Support for multiple simultaneous filters
- **Clear Filters**: One-click filter reset functionality

### 📈 Dynamic Statistics
- **Filtered Totals**: Real-time calculation of sums based on active filters
- **Key Metrics**: Track Net Sales Quantity, Net Amount, and Net Sales Cost
- **Record Counts**: Display filtered and total record counts
- **Performance Optimized**: Efficient handling of large datasets (50k+ rows)

### 🎨 User Interface
- **Modern Design**: Clean, responsive UI built with Tailwind CSS
- **Interactive Tables**: Paginated data display with sorting capabilities
- **Loading States**: Visual feedback during data operations
- **Error Handling**: Comprehensive error messages and validation

## Tech Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database for data storage
- **Mongoose**: MongoDB object modeling
- **Multer**: File upload handling
- **XLSX**: Excel file processing

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Hooks**: Modern state management

## Project Structure

```
project/
├── backend/
│   ├── config/
│   │   └── db.js              # Database connection
│   ├── models/
│   │   └── data.models.js     # MongoDB schemas
│   ├── routes/
│   │   └── route.js           # API endpoints
│   ├── .env                   # Environment variables
│   └── server.js              # Express server setup
├── frontend/
│   ├── src/
│   │   └── app/
│   │       └── dashboard/
│   │           └── page.tsx   # Main dashboard component
│   ├── package.json
│   └── next.config.ts
├── package.json               # Root package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd excel-data-dashboard
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `backend` directory:
```env
MONGO_URI=mongodb://localhost:27017/excel-dashboard
PORT=5000
```

### 4. Start the Application

#### Option 1: Start Both Servers Separately
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

#### Option 2: Start from Root (if configured)
```bash
npm run dev
```

### 5. Access the Application
- Frontend: http://localhost:3001/dashboard
- Backend API: http://localhost:5000/api/dashboard

## API Endpoints

### Data Management
- `POST /api/dashboard/upload` - Upload Excel file
- `GET /api/dashboard/data` - Retrieve paginated data with filters
- `DELETE /api/dashboard/data` - Delete all data

### Statistics & Filtering
- `GET /api/dashboard/stats` - Get overall statistics
- `GET /api/dashboard/totals` - Get filtered totals
- `GET /api/dashboard/filters` - Get available filter options

### Query Parameters
- `category` - Filter by category
- `branch` - Filter by branch
- `supplier` - Filter by supplier
- `articleNo` - Filter by article number
- `page` - Page number for pagination
- `limit` - Records per page

## Usage Guide

### 1. Upload Data
1. Navigate to the dashboard
2. Drag and drop an Excel file or click to select
3. Wait for processing confirmation
4. View uploaded data in the table

### 2. Filter Data
1. Use dropdown filters for Category, Branch, Supplier, or Article Number
2. Apply multiple filters simultaneously
3. Observe real-time updates in statistics and table
4. Clear filters using the "Clear Filters" button

### 3. View Statistics
- **Filtered Records**: Count of records matching current filters
- **Filtered Net Amount**: Sum of net amounts for filtered data
- **Filtered Net SIs Qty**: Sum of quantities for filtered data
- **Filtered Net Sls Cost**: Sum of costs for filtered data

### 4. Manage Data
- Use pagination to navigate through large datasets
- Delete all data using the delete button (with confirmation)
- Upload new files to replace existing data

## Excel File Format

The application expects Excel files with the following columns:
- **Category Filter**: Product category
- **Branch Filter**: Branch identifier
- **Supplier Filter**: Supplier name
- **Article No Filter**: Article number
- **Net SIs Qty**: Numeric quantity value
- **Net Amount**: Numeric amount value
- **Net Sls Cost**: Numeric cost value

## Performance Features

- **Database Indexing**: Optimized queries with proper indexing
- **Aggregation Pipeline**: Efficient MongoDB aggregation for statistics
- **Pagination**: Handle large datasets with server-side pagination
- **Real-time Updates**: Instant filter response without full page reload
- **Error Boundaries**: Graceful error handling and recovery

## Development

### Adding New Features
1. Backend: Add routes in `backend/routes/route.js`
2. Frontend: Update components in `frontend/src/app/dashboard/page.tsx`
3. Database: Modify schemas in `backend/models/data.models.js`

### Testing
- Test file uploads with various Excel formats
- Verify filtering with different data combinations
- Check performance with large datasets
- Validate error handling scenarios

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure MongoDB is running and connection string is correct
2. **File Upload Errors**: Check file format and size limits
3. **Port Conflicts**: Modify ports in configuration if needed
4. **Memory Issues**: Increase Node.js memory limit for large files

### Debug Mode
```bash
# Backend with debug logs
DEBUG=* npm start

# Frontend with detailed errors
npm run dev
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Create an issue in the repository

---

**Built with ❤️ using Node.js, React, and MongoDB**