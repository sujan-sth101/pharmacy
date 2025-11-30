export default function Home() {
  const products = [
    {
      id: 'p1',
      name: 'Acetaminophen 500mg',
      brand: 'HealthCo',
      company: 'WellCare Pharmacy',
      category: 'OTC',
      form: 'Tablet',
      price: 7.99,
      stock: true,
      image: 'https://images.unsplash.com/photo-1587854692152-0f8fef5f3fda?q=80&w=1200&auto=format&fit=crop',
      ingredient: 'Acetaminophen',
      condition: 'Pain, Fever',
    },
    {
      id: 'p2',
      name: 'Ibuprofen 200mg',
      brand: 'MediPlus',
      company: 'PharmaHub',
      category: 'OTC',
      form: 'Tablet',
      price: 6.49,
      stock: true,
      image: 'https://images.unsplash.com/photo-1573883430672-c0656178a6a3?q=80&w=1200&auto=format&fit=crop',
      ingredient: 'Ibuprofen',
      condition: 'Pain, Inflammation',
    },
    {
      id: 'p3',
      name: 'Amoxicillin 500mg',
      brand: 'BioRx',
      company: 'WellCare Pharmacy',
      category: 'Prescription',
      form: 'Capsule',
      price: 12.99,
      stock: false,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop',
      ingredient: 'Amoxicillin',
      condition: 'Bacterial infections',
    },
    {
      id: 'p4',
      name: 'Vitamin D3 2000 IU',
      brand: 'SunLife',
      company: 'PharmaHub',
      category: 'Wellness',
      form: 'Softgel',
      price: 9.99,
      stock: true,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop',
      ingredient: 'Cholecalciferol',
      condition: 'Bone health',
    },
    {
      id: 'p5',
      name: 'Cough Syrup',
      brand: 'Relief+',
      company: 'CityMed',
      category: 'OTC',
      form: 'Syrup',
      price: 8.49,
      stock: true,
      image: 'https://images.unsplash.com/photo-1594068612861-c84c9f2b5f86?q=80&w=1200&auto=format&fit=crop',
      ingredient: 'Dextromethorphan',
      condition: 'Cough',
    },
  ] as const

  const companies = Array.from(new Set(products.map(p => p.company)))
  const categories = Array.from(new Set(products.map(p => p.category)))
  const brands = Array.from(new Set(products.map(p => p.brand)))
  const forms = Array.from(new Set(products.map(p => p.form)))

  return (
    <div className="min-h-screen p-0 bg-gradient-to-b from-white to-neutral-100">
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
            <a className="text-neutral-700 hover:text-emerald-700" href="#">Shop</a>
            <a className="text-neutral-700 hover:text-emerald-700" href="/admin">Admin</a>
            <a className="text-neutral-700 hover:text-emerald-700" href="#">Brands</a>
            <a className="text-neutral-700 hover:text-emerald-700" href="#">Categories</a>
            <a className="text-neutral-700 hover:text-emerald-700" href="#">Help</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="/auth/signin" className="px-3 py-2 rounded-lg border border-neutral-300 text-sm hover:bg-neutral-50">Sign in</a>
            <button className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">Cart (0)</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-10 pb-6">
        <div className="relative overflow-hidden rounded-2xl bg-emerald-50 border border-emerald-100">
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="p-8 md:p-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-emerald-200 px-3 py-1 text-emerald-700 text-xs font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Multi‑vendor marketplace
              </span>
              <h2 className="mt-4 text-3xl md:text-4xl font-semibold leading-tight text-emerald-900">
                Quality medicines and wellness essentials, all in one place
              </h2>
              <p className="mt-3 text-neutral-700">
                Discover products from trusted pharmacies. Compare, filter, and find the right fit for your health needs.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">Start shopping</button>
                <button className="px-4 py-2 rounded-lg border border-emerald-300 text-emerald-800 text-sm hover:bg-white">Learn more</button>
              </div>
            </div>
            <div className="relative h-56 md:h-full">
              <img
                alt="Pharmacy banner"
                src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-emerald-50 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Catalog */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Filters */}
          <aside className="md:col-span-3">
            <div className="rounded-xl border border-neutral-200 bg-white p-4 md:p-5">
              <h3 className="text-lg font-semibold">Filters</h3>

              <div className="mt-4">
                <label className="text-sm font-medium text-neutral-700">Search</label>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 bg-neutral-50">
                  <svg width="16" height="16" viewBox="0 0 24 24" className="text-neutral-500">
                    <path fill="currentColor" d="M21 20l-5.6-5.6A7 7 0 1 0 9 16a7 7 0 0 0 5.4-2.6L20 21zM4 9a5 5 0 1 1 10 0A5 5 0 0 1 4 9z"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Product, ingredient, condition..."
                    className="w-full bg-transparent outline-none text-sm"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-medium text-neutral-700">Company</label>
                <div className="mt-2 grid gap-2">
                  {companies.map(c => (
                    <label key={c} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 rounded border-neutral-300" />
                      <span>{c}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-medium text-neutral-700">Category</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      className="px-3 py-1 rounded-full border border-neutral-300 text-xs hover:border-emerald-400 hover:text-emerald-700"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-medium text-neutral-700">Brand</label>
                <div className="mt-2 grid gap-2">
                  {brands.map(b => (
                    <label key={b} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 rounded border-neutral-300" />
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-medium text-neutral-700">Form</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {forms.map(f => (
                    <button
                      key={f}
                      className="px-3 py-1 rounded-full border border-neutral-300 text-xs hover:border-emerald-400 hover:text-emerald-700"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <label className="text-sm font-medium text-neutral-700">Price</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="number" placeholder="Min" className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-sm" />
                  <span className="text-neutral-500 text-sm">—</span>
                  <input type="number" placeholder="Max" className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-sm" />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 rounded border-neutral-300" />
                  In stock only
                </label>
                <button className="text-sm text-emerald-700 hover:underline">Reset</button>
              </div>

              <button className="mt-6 w-full px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700">
                Apply filters
              </button>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="md:col-span-9">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Featured products</h3>
              <div className="flex items-center gap-2">
                <label className="text-sm text-neutral-600">Sort by:</label>
                <select className="rounded-lg border border-neutral-300 bg-white text-sm px-2 py-1">
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <div key={p.id} className="group rounded-xl border border-neutral-200 bg-white overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative h-40 bg-neutral-50">
                    <img alt={p.name} src={p.image} className="h-full w-full object-cover" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2 py-1 rounded-full bg-white/90 border border-neutral-200 text-xs">{p.category}</span>
                      {!p.stock && (
                        <span className="px-2 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs">Out of stock</span>
                      )}
                      {p.category === 'Prescription' && (
                        <span className="px-2 py-1 rounded-full bg-red-100 text-red-800 border border-red-200 text-xs">Rx Required</span>
                      )}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-medium group-hover:text-emerald-700">{p.name}</h4>
                        <p className="text-sm text-neutral-600">{p.brand} • {p.form}</p>
                        <p className="mt-1 text-xs text-neutral-500">By {p.company}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">${p.price.toFixed(2)}</p>
                        <p className="text-xs text-neutral-500">incl. taxes</p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-xs text-neutral-600">
                        <span className="inline-block">Ingredient: {p.ingredient}</span>
                        <span className="inline-block ml-2">Use: {p.condition}</span>
                      </div>
                    </div>
                    <div className="mt-3">
                      <a
                        href={`/products/${p.id}`}
                        className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm hover:border-emerald-400 hover:text-emerald-700 text-center inline-block"
                      >
                        View details
                      </a>
                    </div>
                    <div className="mt-2">
                      <button
                        className="w-full px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700 disabled:opacity-50"
                        disabled={!p.stock}
                      >
                        {p.stock ? 'Add to cart' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-center gap-2">
              <button className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm hover:bg-neutral-50">Previous</button>
              <button className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm hover:bg-neutral-50">1</button>
              <button className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm hover:bg-neutral-50">2</button>
              <button className="px-3 py-2 rounded-lg border border-neutral-300 bg-white text-sm hover:bg-neutral-50">Next</button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">WP</div>
              <span className="font-semibold">WellPharm</span>
            </div>
            <p className="mt-3 text-neutral-600">Your trusted marketplace for pharmacy products and wellness essentials.</p>
          </div>
          <div>
            <h5 className="font-medium">Shop</h5>
            <ul className="mt-2 space-y-2 text-neutral-600">
              <li>OTC</li>
              <li>Prescription</li>
              <li>Wellness</li>
              <li>Devices</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium">Support</h5>
            <ul className="mt-2 space-y-2 text-neutral-600">
              <li>Contact</li>
              <li>Shipping & pickup</li>
              <li>Returns</li>
              <li>Compliance</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium">Legal</h5>
            <ul className="mt-2 space-y-2 text-neutral-600">
              <li>Terms</li>
              <li>Privacy</li>
              <li>Licenses</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 pb-10 text-xs text-neutral-500">© {new Date().getFullYear()} WellPharm. All rights reserved.</div>
      </footer>
    </div>
  )
}
