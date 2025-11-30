'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('companies')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
      
      if (!user) {
        router.push('/auth/signin')
      }
    }

    getUser()
  }, [router, supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-neutral-100 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold mx-auto mb-4 animate-pulse">WP</div>
          <p className="text-neutral-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-neutral-100">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b border-neutral-200">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">WP</div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">WellPharm Admin</h1>
              <p className="text-xs text-neutral-500">Pharmacy management dashboard</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="/" className="text-neutral-700 hover:text-emerald-700">Store</a>
            <a href="/account" className="text-neutral-700 hover:text-emerald-700">My Account</a>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-600">Admin: {user.email}</span>
            <button
              onClick={handleSignOut}
              className="px-3 py-2 rounded-lg border border-neutral-300 text-sm hover:bg-neutral-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="md:col-span-1">
            <div className="rounded-xl border border-neutral-200 bg-white p-4">
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('companies')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'companies' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Companies
                </button>
                <button
                  onClick={() => setActiveTab('products')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'products' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Products
                </button>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'inventory' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Inventory
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'orders' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Orders
                </button>
                <button
                  onClick={() => setActiveTab('prescriptions')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'prescriptions' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Prescriptions
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <div className="md:col-span-3">
            {activeTab === 'companies' && <CompaniesTab />}
            {activeTab === 'products' && <ProductsTab />}
            {activeTab === 'inventory' && <InventoryTab />}
            {activeTab === 'orders' && <AdminOrdersTab />}
            {activeTab === 'prescriptions' && <AdminPrescriptionsTab />}
          </div>
        </div>
      </div>
    </div>
  )
}

function CompaniesTab() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [companies] = useState([
    {
      id: '1',
      name: 'WellCare Pharmacy',
      email: 'info@wellcare.com',
      phone: '555-0101',
      is_active: true,
      created_at: '2024-01-01'
    },
    {
      id: '2',
      name: 'PharmaHub',
      email: 'contact@pharmahub.com',
      phone: '555-0102',
      is_active: true,
      created_at: '2024-01-02'
    }
  ])

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Pharmacy Companies</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700"
          >
            Add Company
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Company</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Contact</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map(company => (
                <tr key={company.id} className="border-b border-neutral-100">
                  <td className="py-3 px-4">
                    <div>
                      <h3 className="font-medium">{company.name}</h3>
                      <p className="text-sm text-neutral-500">ID: {company.id}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-sm">
                      <p>{company.email}</p>
                      <p className="text-neutral-500">{company.phone}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                      company.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {company.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button className="text-sm text-emerald-700 hover:underline">Edit</button>
                      <button className="text-sm text-emerald-700 hover:underline">Locations</button>
                      <button className="text-sm text-red-600 hover:underline">Deactivate</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Company Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Add New Company</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Company Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Phone</label>
                <input
                  type="tel"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">License Number</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700"
                >
                  Add Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function ProductsTab() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [products] = useState([
    {
      id: '1',
      name: 'Acetaminophen 500mg',
      brand: 'HealthCo',
      company: 'WellCare Pharmacy',
      category: 'OTC',
      form: 'Tablet',
      price: 7.99,
      stock_count: 45,
      requires_prescription: false,
      is_active: true
    },
    {
      id: '2',
      name: 'Amoxicillin 500mg',
      brand: 'BioRx',
      company: 'WellCare Pharmacy',
      category: 'Prescription',
      form: 'Capsule',
      price: 12.99,
      stock_count: 0,
      requires_prescription: true,
      is_active: true
    }
  ])

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Products</h2>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700"
          >
            Add Product
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Product</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Company</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Category</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Price</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Stock</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} className="border-b border-neutral-100">
                  <td className="py-3 px-4">
                    <div>
                      <h3 className="font-medium">{product.name}</h3>
                      <p className="text-sm text-neutral-500">{product.brand} • {product.form}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">{product.company}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <span className="px-2 py-1 rounded-full bg-neutral-100 text-neutral-800 text-xs">
                        {product.category}
                      </span>
                      {product.requires_prescription && (
                        <span className="px-2 py-1 rounded-full bg-red-100 text-red-800 text-xs">
                          Rx Required
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm">${product.price.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span className={`text-sm ${
                      product.stock_count > 0 ? 'text-green-700' : 'text-red-600'
                    }`}>
                      {product.stock_count} units
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button className="text-sm text-emerald-700 hover:underline">Edit</button>
                      <button className="text-sm text-emerald-700 hover:underline">Inventory</button>
                      <button className="text-sm text-red-600 hover:underline">Deactivate</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Product Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Brand</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Company</label>
                <select className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="">Select Company</option>
                  <option value="1">WellCare Pharmacy</option>
                  <option value="2">PharmaHub</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Category</label>
                <select className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="OTC">OTC</option>
                  <option value="Prescription">Prescription</option>
                  <option value="Wellness">Wellness</option>
                  <option value="Devices">Devices</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Form</label>
                <select className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="Tablet">Tablet</option>
                  <option value="Capsule">Capsule</option>
                  <option value="Syrup">Syrup</option>
                  <option value="Cream">Cream</option>
                  <option value="Ointment">Ointment</option>
                  <option value="Softgel">Softgel</option>
                  <option value="Spray">Spray</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Stock Count</label>
                <input
                  type="number"
                  min="0"
                  className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="prescription" className="h-4 w-4 rounded border-neutral-300" />
                <label htmlFor="prescription" className="text-sm text-neutral-700">Requires Prescription</label>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function InventoryTab() {
  const [inventory] = useState([
    {
      id: '1',
      product: 'Acetaminophen 500mg',
      location: 'WellCare Pharmacy - Main Store',
      quantity: 45,
      reorder_level: 10,
      last_updated: '2024-01-20'
    },
    {
      id: '2',
      product: 'Amoxicillin 500mg',
      location: 'WellCare Pharmacy - Main Store',
      quantity: 0,
      reorder_level: 15,
      last_updated: '2024-01-19'
    }
  ])

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Inventory Management</h2>
        <button className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
          Update Stock
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Product</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Location</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Current Stock</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Reorder Level</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(item => (
              <tr key={item.id} className="border-b border-neutral-100">
                <td className="py-3 px-4 font-medium">{item.product}</td>
                <td className="py-3 px-4 text-sm">{item.location}</td>
                <td className="py-3 px-4">
                  <span className={`font-medium ${
                    item.quantity === 0 ? 'text-red-600' : 
                    item.quantity <= item.reorder_level ? 'text-amber-600' : 'text-green-700'
                  }`}>
                    {item.quantity}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm">{item.reorder_level}</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                    item.quantity === 0 ? 'bg-red-100 text-red-800' :
                    item.quantity <= item.reorder_level ? 'bg-amber-100 text-amber-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {item.quantity === 0 ? 'Out of Stock' :
                     item.quantity <= item.reorder_level ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button className="text-sm text-emerald-700 hover:underline">Update</button>
                    <button className="text-sm text-emerald-700 hover:underline">History</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminOrdersTab() {
  const [orders] = useState([
    {
      id: 'ORD-001',
      customer: 'john@example.com',
      total: 45.99,
      status: 'processing',
      created_at: '2024-01-20'
    },
    {
      id: 'ORD-002',
      customer: 'sarah@example.com',
      total: 28.50,
      status: 'confirmed',
      created_at: '2024-01-19'
    }
  ])

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-semibold mb-6">Order Management</h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Order</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Total</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b border-neutral-100">
                <td className="py-3 px-4">
                  <div>
                    <h3 className="font-medium">{order.id}</h3>
                    <p className="text-sm text-neutral-500">{order.created_at}</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{order.customer}</td>
                <td className="py-3 px-4 text-sm">${order.total.toFixed(2)}</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'confirmed' ? 'bg-amber-100 text-amber-800' :
                    'bg-neutral-100 text-neutral-800'
                  }`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button className="text-sm text-emerald-700 hover:underline">View</button>
                    <button className="text-sm text-emerald-700 hover:underline">Update Status</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AdminPrescriptionsTab() {
  const [prescriptions] = useState([
    {
      id: 'RX-001',
      customer: 'john@example.com',
      medication: 'Amoxicillin 500mg',
      doctor: 'Dr. Smith',
      status: 'pending',
      uploaded_date: '2024-01-20'
    },
    {
      id: 'RX-002',
      customer: 'sarah@example.com',
      medication: 'Lisinopril 10mg',
      doctor: 'Dr. Johnson',
      status: 'approved',
      uploaded_date: '2024-01-19'
    }
  ])

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-semibold mb-6">Prescription Management</h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Prescription</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Medication</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Doctor</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-neutral-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {prescriptions.map(rx => (
              <tr key={rx.id} className="border-b border-neutral-100">
                <td className="py-3 px-4">
                  <div>
                    <h3 className="font-medium">{rx.id}</h3>
                    <p className="text-sm text-neutral-500">{rx.uploaded_date}</p>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{rx.customer}</td>
                <td className="py-3 px-4 text-sm">{rx.medication}</td>
                <td className="py-3 px-4 text-sm">{rx.doctor}</td>
                <td className="py-3 px-4">
                  <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                    rx.status === 'approved' ? 'bg-green-100 text-green-800' :
                    rx.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {rx.status.charAt(0).toUpperCase() + rx.status.slice(1)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button className="text-sm text-emerald-700 hover:underline">View</button>
                    <button className="text-sm text-emerald-700 hover:underline">Approve</button>
                    <button className="text-sm text-red-600 hover:underline">Reject</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
