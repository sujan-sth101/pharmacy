'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Account() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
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
          <p className="text-neutral-600">Loading your account...</p>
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
              <h1 className="text-xl font-semibold tracking-tight">WellPharm</h1>
              <p className="text-xs text-neutral-500">Trusted multi‑vendor pharmacy storefront</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="/" className="text-neutral-700 hover:text-emerald-700">Shop</a>
            <a href="#" className="text-neutral-700 hover:text-emerald-700">Brands</a>
            <a href="#" className="text-neutral-700 hover:text-emerald-700">Categories</a>
            <a href="#" className="text-neutral-700 hover:text-emerald-700">Help</a>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-600">Welcome, {user.email}</span>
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
                  onClick={() => setActiveTab('profile')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'profile' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Profile Information
                </button>
                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'addresses' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Addresses
                </button>
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    activeTab === 'orders' ? 'bg-emerald-50 text-emerald-700' : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  Order History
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
            {activeTab === 'profile' && <ProfileTab user={user} />}
            {activeTab === 'addresses' && <AddressesTab />}
            {activeTab === 'orders' && <OrdersTab />}
            {activeTab === 'prescriptions' && <PrescriptionsTab />}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfileTab({ user }: { user: User }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-semibold mb-6">Profile Information</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Email</label>
          <input
            type="email"
            value={user.email || ''}
            disabled
            className="w-full px-4 py-2 rounded-lg border border-neutral-300 bg-neutral-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">Phone Number</label>
          <input
            type="tel"
            placeholder="Enter your phone number"
            className="w-full px-4 py-2 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button className="px-6 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
          Save Changes
        </button>
      </div>
    </div>
  )
}

function AddressesTab() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Addresses</h2>
        <button className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
          Add Address
        </button>
      </div>
      <div className="space-y-4">
        <div className="border border-neutral-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium">Home Address</h3>
              <p className="text-sm text-neutral-600 mt-1">
                123 Main Street<br />
                New York, NY 10001<br />
                United States
              </p>
              <span className="inline-block mt-2 px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs">
                Default
              </span>
            </div>
            <button className="text-sm text-emerald-700 hover:underline">Edit</button>
          </div>
        </div>
        <p className="text-center text-neutral-500 py-8">No additional addresses saved</p>
      </div>
    </div>
  )
}

function OrdersTab() {
  const orders = [
    {
      id: 'ORD-001',
      date: '2024-01-15',
      status: 'delivered',
      total: 45.99,
      items: 3
    },
    {
      id: 'ORD-002', 
      date: '2024-01-20',
      status: 'processing',
      total: 28.50,
      items: 2
    }
  ]

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-semibold mb-6">Order History</h2>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="border border-neutral-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium">{order.id}</h3>
                <p className="text-sm text-neutral-600 mt-1">
                  {order.items} items • ${order.total.toFixed(2)}
                </p>
                <p className="text-xs text-neutral-500 mt-1">Placed on {order.date}</p>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                  'bg-neutral-100 text-neutral-800'
                }`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <div className="mt-2 space-x-2">
                  <button className="text-sm text-emerald-700 hover:underline">View Details</button>
                  <button className="text-sm text-emerald-700 hover:underline">Reorder</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <p className="text-center text-neutral-500 py-8">No orders found</p>
        )}
      </div>
    </div>
  )
}

function PrescriptionsTab() {
  const prescriptions = [
    {
      id: 'RX-001',
      medication: 'Amoxicillin 500mg',
      doctor: 'Dr. Smith',
      status: 'approved',
      uploadedDate: '2024-01-10'
    }
  ]

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Prescriptions</h2>
        <button className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
          Upload Prescription
        </button>
      </div>
      <div className="space-y-4">
        {prescriptions.map(rx => (
          <div key={rx.id} className="border border-neutral-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium">{rx.medication}</h3>
                <p className="text-sm text-neutral-600 mt-1">
                  Prescribed by {rx.doctor}
                </p>
                <p className="text-xs text-neutral-500 mt-1">Uploaded on {rx.uploadedDate}</p>
              </div>
              <div className="text-right">
                <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                  rx.status === 'approved' ? 'bg-green-100 text-green-800' :
                  rx.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {rx.status.charAt(0).toUpperCase() + rx.status.slice(1)}
                </span>
                <div className="mt-2">
                  <button className="text-sm text-emerald-700 hover:underline">View Details</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {prescriptions.length === 0 && (
          <p className="text-center text-neutral-500 py-8">No prescriptions on file</p>
        )}
      </div>
    </div>
  )
}
