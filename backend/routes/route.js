const express = require('express')
const multer = require('multer')
const xlsx = require('xlsx')
const Dashboard = require('../models/data.models')
const router = express.Router()

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
        file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true)
    } else {
      cb(new Error('Only Excel files are allowed'), false)
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50  MB limit
  }
})

// Upload and process Excel file
router.post('/upload', upload.single('excelFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    // Parse Excel file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = xlsx.utils.sheet_to_json(worksheet)

    // Clear existing data (optional - remove if you want to append)
    await Dashboard.deleteMany({})

    // Process and save data
    const processedData = data.map(row => ({
      categoryFilter: row['Category Filter'] || row.CategoryFilter || row.categoryFilter || '',
      branchFilter: row['Branch Filter'] || row.BranchFilter || row.branchFilter || '',
      supplierFilter: row['Supplier Filter'] || row.SupplierFilter || row.supplierFilter || '',
      articleNoFilter: row['ArticleNo'] || row.ArticleNo || row.articleNo || '',
      netSIsQty: parseFloat(row.NetSlsQty || row['NetSlsQty'] || row.netSlsQty || 0),
      netAmount: parseFloat(row.NetAmount || row['NetAmount'] || row.netAmount || 0),
      netSlsCost: parseFloat(row.NetSlsCostValue || row['NetSlsCostValue'] || row.netSlsCostValue || 0)
    }))

    // Filter out invalid records
    const validData = processedData.filter(item => 
      item.categoryFilter && item.branchFilter && item.supplierFilter
    )

    if (validData.length === 0) {
      return res.status(400).json({ error: 'No valid data found in Excel file' })
    }

    // Save to database
    await Dashboard.insertMany(validData)

    res.json({ 
      message: 'File uploaded and processed successfully',
      recordsProcessed: validData.length,
      data: validData.slice(0, 10) // Return first 10 records as preview
    })

  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: 'Failed to process file: ' + error.message })
  }
})

// Get dashboard data with filtering
router.get('/data', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, branch, supplier, articleNo } = req.query

    // Build filter object
    const filter = {}
    if (category) filter.categoryFilter = new RegExp(category, 'i')
    if (branch) filter.branchFilter = new RegExp(branch, 'i')
    if (supplier) filter.supplierFilter = new RegExp(supplier, 'i')
    if (articleNo) filter.articleNoFilter = new RegExp(articleNo, 'i')

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit)

    // Get data with filters and pagination
    const data = await Dashboard.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })

    // Get total count for pagination
    const total = await Dashboard.countDocuments(filter)

    res.json({
      data,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: data.length,
        totalRecords: total
      }
    })

  } catch (error) {
    console.error('Data fetch error:', error)
    res.status(500).json({ error: 'Failed to fetch data: ' + error.message })
  }
})

// Get unique values for filters
router.get('/filters', async (req, res) => {
  try {
    const categories = await Dashboard.distinct('categoryFilter')
    const branches = await Dashboard.distinct('branchFilter')
    const suppliers = await Dashboard.distinct('supplierFilter')
    const articleNos = await Dashboard.distinct('articleNoFilter')

    res.json({
      categories: categories.filter(Boolean).sort(),
      branches: branches.filter(Boolean).sort(),
      suppliers: suppliers.filter(Boolean).sort(),
      articleNos: articleNos.filter(Boolean).sort()
    })

  } catch (error) {
    console.error('Filters fetch error:', error)
    res.status(500).json({ error: 'Failed to fetch filter options: ' + error.message })
  }
})

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const { category, branch, supplier, articleNo } = req.query
    
    // Build filter object
    const filter = {}
    if (category) filter.categoryFilter = new RegExp(category, 'i')
    if (branch) filter.branchFilter = new RegExp(branch, 'i')
    if (supplier) filter.supplierFilter = new RegExp(supplier, 'i')
    if (articleNo) filter.articleNoFilter = new RegExp(articleNo, 'i')

    // Calculate stats
    const stats = await Dashboard.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          totalNetAmount: { $sum: '$netAmount' },
          totalNetSIsQty: { $sum: '$netSIsQty' },
          totalNetSlsCost: { $sum: '$netSlsCost' },
          avgNetAmount: { $avg: '$netAmount' }
        }
      }
    ]);

    const totalCategories = await Dashboard.distinct('categoryFilter')
    const totalBranches = await Dashboard.distinct('branchFilter')
    const totalSuppliers = await Dashboard.distinct('supplierFilter')
    const totalArticleNos = await Dashboard.distinct('articleNoFilter')

    res.json({
      ...(stats[0] || { totalRecords: 0, totalNetAmount: 0, totalNetSIsQty: 0, totalNetSlsCost: 0, avgNetAmount: 0 }),
      totalCategories: totalCategories.length,
      totalBranches: totalBranches.length,
      totalSuppliers: totalSuppliers.length,
      totalArticleNos: totalArticleNos.length
    })

  } catch (error) {
    console.error('Stats fetch error:', error)
    res.status(500).json({ error: 'Failed to fetch statistics: ' + error.message })
  }
})

// GET route for filtered totals (optimized for dynamic filtering)
router.get('/totals', async (req, res) => {
  try {
    const { category, branch, supplier, articleNo } = req.query
    
    // Build filter object
    const filter = {}
    if (category) filter.categoryFilter = new RegExp(category, 'i')
    if (branch) filter.branchFilter = new RegExp(branch, 'i')
    if (supplier) filter.supplierFilter = new RegExp(supplier, 'i')
    if (articleNo) filter.articleNoFilter = new RegExp(articleNo, 'i')

    // Calculate filtered totals using aggregation for efficiency
    const totals = await Dashboard.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalNetSIsQty: { $sum: '$netSIsQty' },
          totalNetAmount: { $sum: '$netAmount' },
          totalNetSlsCost: { $sum: '$netSlsCost' },
          recordCount: { $sum: 1 }
        }
      }
    ])

    const result = totals[0] || {
      totalNetSIsQty: 0,
      totalNetAmount: 0,
      totalNetSlsCost: 0,
      recordCount: 0
    }

    res.json(result)

  } catch (error) {
    console.error('Totals fetch error:', error)
    res.status(500).json({ error: 'Failed to fetch totals: ' + error.message })
  }
})

// DELETE route to remove all data
router.delete('/data', async (req, res) => {
  try {
    const result = await Dashboard.deleteMany({})
    res.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} records`,
      deletedCount: result.deletedCount
    })
  } catch (error) {
    console.error('Delete error:', error)
    res.status(500).json({ error: 'Failed to delete data' })
  }
})

module.exports = router