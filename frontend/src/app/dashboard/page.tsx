'use client'

import { useState, useEffect, useCallback } from 'react'

interface DashboardData {
  _id: string
  categoryFilter: string
  branchFilter: string
  supplierFilter: string
  articleNoFilter: string
  netSIsQty: number
  netAmount: number
  netSlsCost: number
  createdAt: string
}

interface FilterOptions {
  categories: string[]
  branches: string[]
  suppliers: string[]
  articleNos: string[]
}

interface Stats {
  totalRecords: number
  totalNetAmount: number
  totalNetSIsQty: number
  totalNetSlsCost: number
  avgNetAmount: number
  totalCategories: number
  totalBranches: number
  totalSuppliers: number
  totalArticleNos: number
}

interface Pagination {
  current: number
  total: number
  count: number
  totalRecords: number
}

interface FilteredTotals {
  totalNetSIsQty: number
  totalNetAmount: number
  totalNetSlsCost: number
  recordCount: number
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData[]>([])
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    categories: [],
    branches: [],
    suppliers: [],
    articleNos: []
  })
  const [stats, setStats] = useState<Stats>({
    totalRecords: 0,
    totalNetAmount: 0,
    totalNetSIsQty: 0,
    totalNetSlsCost: 0,
    avgNetAmount: 0,
    totalCategories: 0,
    totalBranches: 0,
    totalSuppliers: 0,
    totalArticleNos: 0
  })
  const [pagination, setPagination] = useState<Pagination>({
    current: 1,
    total: 1,
    count: 0,
    totalRecords: 0
  })
  const [filters, setFilters] = useState({
    category: '',
    branch: '',
    supplier: '',
    articleNo: ''
  })
  const [filteredTotals, setFilteredTotals] = useState<FilteredTotals>({
    totalNetSIsQty: 0,
    totalNetAmount: 0,
    totalNetSlsCost: 0,
    recordCount: 0
  })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const API_BASE = 'http://localhost:5000/api/dashboard'

  // Fetch data with filters
  const fetchData = useCallback(async (page = 1) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '50'
      })
      
      if (filters.category) params.append('category', filters.category)
      if (filters.branch) params.append('branch', filters.branch)
      if (filters.supplier) params.append('supplier', filters.supplier)
      if (filters.articleNo) params.append('articleNo', filters.articleNo)

      const response = await fetch(`${API_BASE}/data?${params}`)
      if (!response.ok) throw new Error('Failed to fetch data')
      
      const result = await response.json()
      setData(result.data)
      setPagination(result.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Fetch filter options
  const fetchFilterOptions = async () => {
    try {
      const response = await fetch(`${API_BASE}/filters`)
      if (!response.ok) throw new Error('Failed to fetch filter options')
      const result = await response.json()
      setFilterOptions(result)
    } catch (err) {
      console.error('Failed to fetch filter options:', err)
    }
  }

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/stats`)
      if (!response.ok) throw new Error('Failed to fetch statistics')
      const result = await response.json()
      setStats(result)
    } catch (err) {
      console.error('Failed to fetch statistics:', err)
    }
  }

  // Fetch filtered totals
  const fetchFilteredTotals = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.category) params.append('category', filters.category)
      if (filters.branch) params.append('branch', filters.branch)
      if (filters.supplier) params.append('supplier', filters.supplier)
      if (filters.articleNo) params.append('articleNo', filters.articleNo)
      
      const response = await fetch(`${API_BASE}/totals?${params}`)
      if (!response.ok) throw new Error('Failed to fetch filtered totals')
      const result = await response.json()
      setFilteredTotals(result)
    } catch (err) {
      console.error('Failed to fetch filtered totals:', err)
    }
  }

  // Handle file upload
  const handleFileUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('excelFile', selectedFile)

      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const result = await response.json()
      setSuccess(`File uploaded successfully! Processed ${result.recordsProcessed} records.`)
      setSelectedFile(null)
      
      // Refresh data and options
      await Promise.all([
        fetchData(),
        fetchFilterOptions(),
        fetchStats(),
        fetchFilteredTotals()
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  // Handle drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
          file.type === 'application/vnd.ms-excel') {
        setSelectedFile(file)
        setError('')
      } else {
        setError('Please select an Excel file (.xlsx or .xls)')
      }
    }
  }

  // Handle filter changes
  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  // Clear filters
  const clearFilters = () => {
    setFilters({ category: '', branch: '', supplier: '', articleNo: '' })
  }

  // Handle delete all data
  const handleDeleteAllData = async () => {
    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${API_BASE}/data`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Delete failed')
      }

      const result = await response.json()
      setSuccess(`Successfully deleted ${result.deletedCount} records`)
      setShowDeleteConfirm(false)
      
      // Refresh data and stats
      await Promise.all([
        fetchData(),
        fetchFilterOptions(),
        fetchStats(),
        fetchFilteredTotals()
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  // Initial data load
  useEffect(() => {
    fetchData()
    fetchFilterOptions()
    fetchStats()
    fetchFilteredTotals()
  }, [])

  // Refetch data when filters change
  useEffect(() => {
    fetchData(1)
  }, [fetchData])

  // Refetch filtered totals when filters change
  useEffect(() => {
    fetchFilteredTotals()
  }, [filters.category, filters.branch, filters.supplier, filters.articleNo])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
        
        {/* Dynamic Filtered Totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Filtered Records</h3>
            <p className="text-2xl font-bold text-gray-900">{filteredTotals.recordCount.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Filtered Net Amount</h3>
            <p className="text-2xl font-bold text-green-600">${filteredTotals.totalNetAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Filtered Net SIs Qty</h3>
            <p className="text-2xl font-bold text-blue-600">{filteredTotals.totalNetSIsQty.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Filtered Net Sls Cost</h3>
            <p className="text-2xl font-bold text-purple-600">${filteredTotals.totalNetSlsCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
        </div>
        
        {/* Additional Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Avg Net Amount</h3>
            <p className="text-2xl font-bold text-orange-600">${stats.avgNetAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Categories</h3>
            <p className="text-2xl font-bold text-blue-600">{stats.totalCategories}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Branches</h3>
            <p className="text-2xl font-bold text-green-600">{stats.totalBranches}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Suppliers</h3>
            <p className="text-2xl font-bold text-purple-600">{stats.totalSuppliers}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Article Numbers</h3>
            <p className="text-2xl font-bold text-red-600">{stats.totalArticleNos}</p>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Upload Excel File</h2>
          
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="space-y-4">
              <div className="text-gray-600">
                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="mt-2">Drag and drop your Excel file here, or</p>
              </div>
              
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setSelectedFile(file)
                    setError('')
                  }
                }}
                className="hidden"
                id="file-upload"
              />
              
              <label
                htmlFor="file-upload"
                className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Choose File
              </label>
              
              {selectedFile && (
                <p className="text-sm text-gray-600">Selected: {selectedFile.name}</p>
              )}
            </div>
          </div>
          
          <div className="mt-4 flex justify-between items-center">
            <div className="flex space-x-4">
              <button
                onClick={handleFileUpload}
                disabled={!selectedFile || uploading}
                className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {uploading ? 'Uploading...' : 'Upload & Process'}
              </button>
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                disabled={deleting || stats.totalRecords === 0}
                className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {deleting ? 'Deleting...' : 'Delete All Data'}
              </button>
            </div>
            
            {selectedFile && (
              <button
                onClick={() => setSelectedFile(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            )}
          </div>
          
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
        </div>

        {/* Filters Section */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {filterOptions.categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
              <select
                value={filters.branch}
                onChange={(e) => handleFilterChange('branch', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Branches</option>
                {filterOptions.branches.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <select
                value={filters.supplier}
                onChange={(e) => handleFilterChange('supplier', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Suppliers</option>
                {filterOptions.suppliers.map(supplier => (
                  <option key={supplier} value={supplier}>{supplier}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 min-w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Article No</label>
              <select
                value={filters.articleNo}
                onChange={(e) => handleFilterChange('articleNo', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Article Numbers</option>
                {filterOptions.articleNos.map(articleNo => (
                  <option key={articleNo} value={articleNo}>{articleNo}</option>
                ))}
              </select>
            </div>
            
            <button
              onClick={clearFilters}
              className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Data ({pagination.totalRecords} records)</h2>

            
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No data available. Upload an Excel file to get started.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category Filter</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch Filter</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier Filter</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Article No Filter</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net SIs Qty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Sls Cost</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((item) => (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.categoryFilter}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.branchFilter}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.supplierFilter}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.articleNoFilter}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.netSIsQty.toLocaleString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.netAmount.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.netSlsCost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {pagination.total > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {((pagination.current - 1) * 50) + 1} to {Math.min(pagination.current * 50, pagination.totalRecords)} of {pagination.totalRecords} results
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => fetchData(pagination.current - 1)}
                      disabled={pagination.current === 1}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:bg-gray-100 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-700">
                      Page {pagination.current} of {pagination.total}
                    </span>
                    <button
                      onClick={() => fetchData(pagination.current + 1)}
                      disabled={pagination.current === pagination.total}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:bg-gray-100 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete all Excel data? This action cannot be undone.
                <br /><br />
                <strong>{stats.totalRecords.toLocaleString()} records</strong> will be permanently deleted.
              </p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAllData}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete All'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}