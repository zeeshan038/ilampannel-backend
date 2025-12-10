# Fee Voucher Generation - API Documentation

## Overview

The fee system now supports three payment methods:

1. **Single Direct Payment** - Pay fee immediately (existing functionality)
2. **Monthly Voucher Generation** - Generate unpaid voucher for a specific month
3. **Bulk Voucher Generation** - Generate all unpaid vouchers for a student

---

## API Endpoints

### 1. Generate Monthly Voucher

**POST** `/api/fee/generate-monthly/:studentId`

Generate a single unpaid fee voucher for a specific month/year.

**Access**: Private (requires authentication)

**URL Parameters**:
- `studentId` - MongoDB ObjectId of the student

**Request Body**:
```json
{
  "month": 11,
  "year": 2024,
  "feeType": "Monthly Fee"
}
```

**Fields**:
- `month` (required): Month number (1-12)
- `year` (required): Year (e.g., 2024)
- `feeType` (optional): Type of fee, defaults to "Monthly Fee"
  - Options: "Admission Fee", "Monthly Fee", "Transport Fee", "Exam Fee", "Other"

**Success Response** (201):
```json
{
  "success": true,
  "message": "Monthly fee voucher for 11/2024 generated successfully",
  "voucher": {
    "_id": "507f1f77bcf86cd799439011",
    "adminId": "507f1f77bcf86cd799439012",
    "studentId": "507f1f77bcf86cd799439013",
    "serialNumber": "STD001",
    "name": "Jane Smith",
    "month": 11,
    "year": 2024,
    "amount": 5000,
    "paidAmount": 0,
    "feeType": "Monthly Fee",
    "paymentStatus": "unpaid",
    "createdAt": "2024-11-29T...",
    "updatedAt": "2024-11-29T..."
  }
}
```

**Error Responses**:

**400 - Missing Fields**:
```json
{
  "success": false,
  "message": "Month and year are required"
}
```

**400 - Invalid Month**:
```json
{
  "success": false,
  "message": "Month must be between 1 and 12"
}
```

**400 - Duplicate Voucher**:
```json
{
  "success": false,
  "message": "Fee voucher for 11/2024 already exists",
  "existingVoucher": { ... }
}
```

**404 - Student Not Found**:
```json
{
  "success": false,
  "message": "Student not found"
}
```

---

### 2. Generate Bulk Vouchers

**POST** `/api/fee/generate-bulk/:studentId`

Generate all unpaid fee vouchers for a student from admission date to current month (or custom date range).

**Access**: Private (requires authentication)

**URL Parameters**:
- `studentId` - MongoDB ObjectId of the student

**Request Body** (all fields optional):
```json
{
  "feeType": "Monthly Fee",
  "startMonth": 1,
  "startYear": 2024,
  "endMonth": 12,
  "endYear": 2024
}
```

**Fields**:
- `feeType` (optional): Type of fee, defaults to "Monthly Fee"
- `startMonth` (optional): Starting month, defaults to admission month
- `startYear` (optional): Starting year, defaults to admission year
- `endMonth` (optional): Ending month, defaults to current month
- `endYear` (optional): Ending year, defaults to current year

**Success Response** (201):
```json
{
  "success": true,
  "message": "8 fee voucher(s) generated successfully",
  "created": 8,
  "vouchers": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "adminId": "507f1f77bcf86cd799439012",
      "studentId": "507f1f77bcf86cd799439013",
      "serialNumber": "STD001",
      "name": "Jane Smith",
      "month": 1,
      "year": 2024,
      "amount": 5000,
      "paidAmount": 0,
      "feeType": "Monthly Fee",
      "paymentStatus": "unpaid",
      "createdAt": "2024-11-29T...",
      "updatedAt": "2024-11-29T..."
    },
    // ... more vouchers
  ]
}
```

**Success Response - No Vouchers Needed** (200):
```json
{
  "success": true,
  "message": "All vouchers already exist for this period",
  "created": 0,
  "vouchers": []
}
```

**Error Responses**:

**404 - Student Not Found**:
```json
{
  "success": false,
  "message": "Student not found"
}
```

---

## How It Works

### Monthly Voucher Generation

1. Validates month (1-12) and year are provided
2. Checks if student exists
3. Checks if voucher already exists for that month/year/feeType combination
4. Creates new voucher with:
   - `amount`: From `student.feeAmount`
   - `paidAmount`: 0
   - `paymentStatus`: "unpaid"
   - `serialNumber` and `name`: From student record

### Bulk Voucher Generation

1. Checks if student exists
2. Determines date range:
   - **Default**: From admission month/year to current month/year
   - **Custom**: Uses provided startMonth/startYear and endMonth/endYear
3. Fetches all existing vouchers for the student
4. Generates list of missing months
5. Creates vouchers only for months that don't already have one
6. Bulk inserts all new vouchers

### Duplicate Prevention

Both endpoints prevent duplicate vouchers by checking existing records before creation. The check is based on:
- `studentId`
- `month`
- `year`
- `feeType`

---

## Usage Examples

### Example 1: Generate November 2024 Voucher

```bash
curl -X POST http://localhost:5000/api/fee/generate-monthly/507f1f77bcf86cd799439013 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "month": 11,
    "year": 2024,
    "feeType": "Monthly Fee"
  }'
```

### Example 2: Generate All Unpaid Vouchers (Default Range)

```bash
curl -X POST http://localhost:5000/api/fee/generate-bulk/507f1f77bcf86cd799439013 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "feeType": "Monthly Fee"
  }'
```

### Example 3: Generate Vouchers for Specific Range

```bash
curl -X POST http://localhost:5000/api/fee/generate-bulk/507f1f77bcf86cd799439013 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "feeType": "Monthly Fee",
    "startMonth": 1,
    "startYear": 2024,
    "endMonth": 6,
    "endYear": 2024
  }'
```

### Example 4: JavaScript/Fetch

```javascript
// Generate monthly voucher
const generateMonthlyVoucher = async (studentId, month, year) => {
  const response = await fetch(`http://localhost:5000/api/fee/generate-monthly/${studentId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ month, year, feeType: 'Monthly Fee' })
  });
  return await response.json();
};

// Generate bulk vouchers
const generateBulkVouchers = async (studentId) => {
  const response = await fetch(`http://localhost:5000/api/fee/generate-bulk/${studentId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ feeType: 'Monthly Fee' })
  });
  return await response.json();
};
```

---

## Frontend Integration

### Monthly Voucher Generation Flow

1. User selects student
2. User selects month and year
3. Frontend calls `POST /api/fee/generate-monthly/:studentId`
4. Display success message or error if voucher already exists

### Bulk Voucher Generation Flow

1. User selects student
2. Frontend calls `POST /api/fee/generate-bulk/:studentId`
3. Display number of vouchers created
4. Show list of generated vouchers

---

## Updated Fee Model

The Fee model now includes a `name` field:

```javascript
{
  adminId: ObjectId,
  studentId: ObjectId,
  serialNumber: String,
  name: String,           // NEW: Student name for easier identification
  month: Number,
  year: Number,
  amount: Number,
  paidAmount: Number,
  paymentDate: Date,
  feeType: String,
  paymentStatus: String,
  timestamps: true
}
```

---

## Notes

- **Duplicate Prevention**: Both endpoints check for existing vouchers before creation
- **Default Amount**: Vouchers use `student.feeAmount` as the default amount
- **Default Status**: All generated vouchers start with `paymentStatus: "unpaid"` and `paidAmount: 0`
- **Date Range**: Bulk generation defaults to admission date → current month
- **Authentication**: Both endpoints require JWT authentication
- **Fee Types**: Support all existing fee types (Admission, Monthly, Transport, Exam, Other)

---

## Testing Checklist

- [x] Monthly voucher generation creates unpaid voucher
- [x] Monthly voucher prevents duplicates
- [x] Bulk voucher generates multiple vouchers
- [x] Bulk voucher skips existing months
- [x] Bulk voucher uses admission date as default start
- [x] Bulk voucher uses current month as default end
- [x] Custom date range works for bulk generation
- [x] Student validation works (404 if not found)
- [x] Month validation works (1-12 range)
- [x] Fee amount comes from student.feeAmount
- [x] Authentication required for both endpoints

---

**Last Updated**: November 29, 2024
