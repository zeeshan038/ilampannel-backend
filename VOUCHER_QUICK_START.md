# Fee Voucher Generation - Quick Start

## 🎯 Primary Use Case: Generate Vouchers for All Students

### Generate Monthly Vouchers for ALL Students (Recommended)

**POST** `/api/fee/generate-monthly-all`

This is the **main endpoint** you'll use. It generates vouchers for all your students at once for a specific month.

**Request**:
```json
{
  "month": 11,
  "year": 2024,
  "feeType": "Monthly Fee"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Generated 1000 voucher(s) for 11/2024",
  "created": 1000,
  "skipped": 0,
  "totalStudents": 1000,
  "vouchers": [ ... ]
}
```

**Example Usage**:
```bash
curl -X POST http://localhost:5000/api/fee/generate-monthly-all \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"month":11,"year":2024,"feeType":"Monthly Fee"}'
```

**JavaScript**:
```javascript
const generateMonthlyForAll = async (month, year) => {
  const response = await fetch('http://localhost:5000/api/fee/generate-monthly-all', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ month, year, feeType: 'Monthly Fee' })
  });
  return await response.json();
};

// Usage: Generate November 2024 vouchers for all students
const result = await generateMonthlyForAll(11, 2024);
console.log(`Created ${result.created} vouchers`);
```

---

## 📋 All Available Endpoints

### 1. Generate Monthly Vouchers for ALL Students ⭐ (Primary)
**POST** `/api/fee/generate-monthly-all`

- Generates vouchers for **all students** at once
- Perfect for monthly fee generation
- Automatically skips students who already have vouchers
- Returns count of created and skipped vouchers

**When to use**: Monthly fee generation for your entire school

---

### 2. Generate Monthly Voucher for Single Student
**POST** `/api/fee/generate-monthly/:studentId`

- Generates voucher for **one specific student**
- Useful for new admissions or special cases

**When to use**: Individual student voucher generation (rare cases)

---

### 3. Generate Bulk Vouchers for Single Student
**POST** `/api/fee/generate-bulk/:studentId`

- Generates **all unpaid vouchers** for one student
- From admission date to current month
- Useful for students with payment arrears

**When to use**: Backfilling vouchers for a student who joined mid-year

---

## 🚀 Common Workflows

### Workflow 1: Monthly Fee Generation (Most Common)

```javascript
// At the start of each month, generate vouchers for all students
async function generateMonthlyFees() {
  const currentDate = new Date();
  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();
  
  const result = await fetch('http://localhost:5000/api/fee/generate-monthly-all', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ month, year, feeType: 'Monthly Fee' })
  });
  
  const data = await result.json();
  console.log(`✅ Generated ${data.created} vouchers`);
  console.log(`⏭️  Skipped ${data.skipped} (already exist)`);
}
```

### Workflow 2: New Student Admission

```javascript
// When a new student joins mid-year, generate all their vouchers
async function generateVouchersForNewStudent(studentId) {
  const result = await fetch(`http://localhost:5000/api/fee/generate-bulk/${studentId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ feeType: 'Monthly Fee' })
  });
  
  const data = await result.json();
  console.log(`✅ Generated ${data.created} vouchers for new student`);
}
```

---

## ✨ Key Features

✅ **Bulk Generation**: Create 1000+ vouchers in one request  
✅ **Duplicate Prevention**: Automatically skips existing vouchers  
✅ **Auto Amount**: Uses each student's `feeAmount`  
✅ **Unpaid Status**: All vouchers start as unpaid  
✅ **Fast**: Efficient bulk insert  

---

## 📊 Response Details

### Success Response (201)
```json
{
  "success": true,
  "message": "Generated 1000 voucher(s) for 11/2024",
  "created": 1000,        // Number of new vouchers created
  "skipped": 0,           // Number of students who already had vouchers
  "totalStudents": 1000,  // Total students in your system
  "vouchers": [...]       // Array of created vouchers
}
```

### Already Generated (200)
```json
{
  "success": true,
  "message": "All students already have vouchers for 11/2024",
  "created": 0,
  "skipped": 1000,
  "vouchers": []
}
```

---

## 🔄 Restart Server

**Important**: After the code changes, restart your server:

```bash
# Stop server (Ctrl+C)
npm run server
```

---

## 📝 Summary

**For 1000 students**, use:
- **`POST /api/fee/generate-monthly-all`** - Generate monthly vouchers for everyone
- Just pass `month`, `year`, and `feeType` in the body
- No need to loop through student IDs!

**Last Updated**: November 29, 2024
