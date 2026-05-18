import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { hashPassword, verifyPassword, signToken, getCurrentUserFromRequest } from '@/lib/auth'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

let client
let db
let seeded = false

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  if (!seeded) {
    await seedDatabase(db)
    seeded = true
  }
  return db
}

const GPU_MODELS = [
  { model: 'H100 SXM5', vram: 80, perf: 989, base: 2.49 },
  { model: 'H100 PCIe', vram: 80, perf: 756, base: 2.19 },
  { model: 'A100 SXM4', vram: 80, perf: 624, base: 1.79 },
  { model: 'A100 PCIe', vram: 40, perf: 312, base: 1.29 },
  { model: 'RTX 4090', vram: 24, perf: 165, base: 0.49 },
  { model: 'RTX 4080', vram: 16, perf: 130, base: 0.39 },
  { model: 'RTX 3090', vram: 24, perf: 113, base: 0.29 },
  { model: 'RTX A6000', vram: 48, perf: 154, base: 0.79 },
  { model: 'L40S', vram: 48, perf: 362, base: 1.09 },
  { model: 'RTX 4070 Ti', vram: 12, perf: 82, base: 0.21 },
]
const LOCATIONS = ['US-East', 'US-West', 'EU-Central', 'EU-West', 'Asia-Tokyo', 'Asia-Singapore', 'Canada', 'Brazil']
const HOSTS = ['NeuralForge', 'CloudGPU.io', 'DeepRack', 'CryoCompute', 'TensorBay', 'PixelMine', 'ByteVault', 'OmegaCluster', 'FusionGrid', 'QuantaLabs']

async function seedDatabase(db) {
  // Seed admin
  const adminEmail = 'admin@idlegpurent.com'
  const existingAdmin = await db.collection('users').findOne({ email: adminEmail })
  if (!existingAdmin) {
    await db.collection('users').insertOne({
      id: uuidv4(),
      email: adminEmail,
      name: 'Admin',
      password: hashPassword('@Abc123456'),
      role: 'admin',
      createdAt: new Date(),
    })
  }
  // Seed demo user
  const demoEmail = 'demo@idlegpurent.com'
  const existingDemo = await db.collection('users').findOne({ email: demoEmail })
  if (!existingDemo) {
    await db.collection('users').insertOne({
      id: uuidv4(),
      email: demoEmail,
      name: 'Demo User',
      password: hashPassword('demo1234'),
      role: 'user',
      createdAt: new Date(),
    })
  }
  // Seed GPU listings
  const count = await db.collection('gpu_listings').countDocuments()
  if (count < 30) {
    const listings = []
    for (let i = 0; i < 60; i++) {
      const g = GPU_MODELS[i % GPU_MODELS.length]
      const numGpus = [1, 1, 1, 2, 2, 4, 8][i % 7]
      const reliability = (90 + Math.random() * 9.9).toFixed(2)
      const variance = 0.7 + Math.random() * 0.6
      const pricePerHour = +(g.base * variance).toFixed(2)
      listings.push({
        id: uuidv4(),
        host: HOSTS[i % HOSTS.length],
        gpuModel: g.model,
        gpuCount: numGpus,
        vram: g.vram,
        teraflops: g.perf,
        cpuCores: numGpus * 8 + Math.floor(Math.random() * 16),
        ramGb: numGpus * 32 + Math.floor(Math.random() * 64),
        diskGb: 100 + Math.floor(Math.random() * 2000),
        netDown: 100 + Math.floor(Math.random() * 9900),
        netUp: 100 + Math.floor(Math.random() * 9900),
        location: LOCATIONS[i % LOCATIONS.length],
        pricePerHour,
        reliability: parseFloat(reliability),
        verified: i % 3 !== 0,
        available: true,
        dlperf: +(g.perf / 10 * variance).toFixed(2),
        createdAt: new Date(),
      })
    }
    await db.collection('gpu_listings').insertMany(listings)
  }
}

function corsResponse(res) {
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.headers.set('Access-Control-Allow-Credentials', 'true')
  return res
}

function json(data, init = {}) {
  return corsResponse(NextResponse.json(data, init))
}

const PLANS = {
  starter: { id: 'starter', name: 'Starter', price: 49, gpu_credits: 100 },
  professional: { id: 'professional', name: 'Professional', price: 199, gpu_credits: 500 },
  enterprise: { id: 'enterprise', name: 'Enterprise', price: 599, gpu_credits: 2000 },
}

export async function OPTIONS() {
  return corsResponse(new NextResponse(null, { status: 200 }))
}

async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = '/' + path.join('/')
  const method = request.method

  try {
    const db = await connectToMongo()

    if ((route === '/' || route === '/root') && method === 'GET') {
      return json({ message: 'idleGPUrent API', version: '1.0' })
    }

    // ============ AUTH ============
    if (route === '/auth/signup' && method === 'POST') {
      const body = await request.json()
      const { email, password, name } = body
      if (!email || !password) return json({ error: 'email and password required' }, { status: 400 })
      const existing = await db.collection('users').findOne({ email: email.toLowerCase() })
      if (existing) return json({ error: 'Email already registered' }, { status: 400 })
      const user = {
        id: uuidv4(),
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
        password: hashPassword(password),
        role: 'user',
        createdAt: new Date(),
      }
      await db.collection('users').insertOne(user)
      const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name })
      const res = json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token })
      res.headers.set('Set-Cookie', `token=${token}; Path=/; Max-Age=2592000; SameSite=Lax`)
      return res
    }

    if (route === '/auth/login' && method === 'POST') {
      const body = await request.json()
      const { email, password } = body
      const user = await db.collection('users').findOne({ email: (email || '').toLowerCase() })
      if (!user || !verifyPassword(password, user.password)) {
        return json({ error: 'Invalid credentials' }, { status: 401 })
      }
      const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name })
      const res = json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token })
      res.headers.set('Set-Cookie', `token=${token}; Path=/; Max-Age=2592000; SameSite=Lax`)
      return res
    }

    if (route === '/auth/me' && method === 'GET') {
      const u = getCurrentUserFromRequest(request)
      if (!u) return json({ user: null })
      const full = await db.collection('users').findOne({ id: u.id })
      if (!full) return json({ user: null })
      return json({ user: { id: full.id, email: full.email, name: full.name, role: full.role, stripeCustomerId: full.stripeCustomerId, subscription: full.subscription } })
    }

    if (route === '/auth/logout' && method === 'POST') {
      const res = json({ ok: true })
      res.headers.set('Set-Cookie', 'token=; Path=/; Max-Age=0')
      return res
    }

    // ============ GPU MARKETPLACE ============
    if (route === '/gpus' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const filter = {}
      const model = searchParams.get('model')
      const location = searchParams.get('location')
      const minVram = searchParams.get('minVram')
      const maxPrice = searchParams.get('maxPrice')
      const verified = searchParams.get('verified')
      const sort = searchParams.get('sort') || 'pricePerHour'
      const order = searchParams.get('order') === 'desc' ? -1 : 1

      if (model) filter.gpuModel = { $regex: model, $options: 'i' }
      if (location) filter.location = location
      if (minVram) filter.vram = { $gte: parseInt(minVram) }
      if (maxPrice) filter.pricePerHour = { $lte: parseFloat(maxPrice) }
      if (verified === 'true') filter.verified = true

      const listings = await db.collection('gpu_listings')
        .find(filter)
        .sort({ [sort]: order })
        .limit(100)
        .toArray()
      return json({ listings: listings.map(({ _id, ...r }) => r) })
    }

    if (route === '/gpus/stats' && method === 'GET') {
      const total = await db.collection('gpu_listings').countDocuments()
      const verified = await db.collection('gpu_listings').countDocuments({ verified: true })
      const agg = await db.collection('gpu_listings').aggregate([
        { $group: { _id: '$gpuModel', count: { $sum: 1 }, avgPrice: { $avg: '$pricePerHour' } } },
        { $sort: { count: -1 } }
      ]).toArray()
      return json({ total, verified, byModel: agg.map(a => ({ model: a._id, count: a.count, avgPrice: +a.avgPrice.toFixed(2) })) })
    }

    if (route.match(/^\/gpus\/[^/]+$/) && method === 'GET') {
      const id = route.split('/')[2]
      const listing = await db.collection('gpu_listings').findOne({ id })
      if (!listing) return json({ error: 'Not found' }, { status: 404 })
      const { _id, ...rest } = listing
      return json({ listing: rest })
    }

    // ============ RENTALS ============
    if (route === '/rentals' && method === 'POST') {
      const u = getCurrentUserFromRequest(request)
      if (!u) return json({ error: 'Unauthorized' }, { status: 401 })
      const body = await request.json()
      const { listingId, hours, image } = body
      const listing = await db.collection('gpu_listings').findOne({ id: listingId })
      if (!listing) return json({ error: 'Listing not found' }, { status: 404 })
      const rental = {
        id: uuidv4(),
        userId: u.id,
        listingId,
        gpuModel: listing.gpuModel,
        gpuCount: listing.gpuCount,
        host: listing.host,
        location: listing.location,
        hours: hours || 1,
        pricePerHour: listing.pricePerHour,
        totalCost: +(listing.pricePerHour * (hours || 1)).toFixed(2),
        image: image || 'pytorch/pytorch:latest',
        status: 'running',
        sshPort: 20000 + Math.floor(Math.random() * 40000),
        ipAddress: `${100 + Math.floor(Math.random() * 155)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        createdAt: new Date(),
      }
      await db.collection('rentals').insertOne(rental)
      const { _id, ...rest } = rental
      return json({ rental: rest })
    }

    if (route === '/rentals' && method === 'GET') {
      const u = getCurrentUserFromRequest(request)
      if (!u) return json({ error: 'Unauthorized' }, { status: 401 })
      const filter = u.role === 'admin' ? {} : { userId: u.id }
      const rentals = await db.collection('rentals').find(filter).sort({ createdAt: -1 }).limit(100).toArray()
      return json({ rentals: rentals.map(({ _id, ...r }) => r) })
    }

    if (route.match(/^\/rentals\/[^/]+\/stop$/) && method === 'POST') {
      const u = getCurrentUserFromRequest(request)
      if (!u) return json({ error: 'Unauthorized' }, { status: 401 })
      const id = route.split('/')[2]
      await db.collection('rentals').updateOne({ id, userId: u.id }, { $set: { status: 'stopped', stoppedAt: new Date() } })
      return json({ ok: true })
    }

    // ============ STRIPE ============
    if (route === '/stripe/checkout' && method === 'POST') {
      const u = getCurrentUserFromRequest(request)
      if (!u) return json({ error: 'Unauthorized' }, { status: 401 })
      const { planId } = await request.json()
      const plan = PLANS[planId]
      if (!plan) return json({ error: 'Invalid plan' }, { status: 400 })

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        customer_email: u.email,
        line_items: [{
          price_data: {
            currency: 'usd',
            recurring: { interval: 'month' },
            product_data: {
              name: `idleGPUrent ${plan.name} Plan`,
              description: `${plan.gpu_credits} GPU credits per month`,
            },
            unit_amount: plan.price * 100,
          },
          quantity: 1,
        }],
        success_url: `${baseUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/billing/cancel`,
        metadata: { userId: u.id, planId: plan.id },
      })
      return json({ url: session.url })
    }

    if (route === '/stripe/session' && method === 'GET') {
      const { searchParams } = new URL(request.url)
      const sessionId = searchParams.get('session_id')
      if (!sessionId) return json({ error: 'session_id required' }, { status: 400 })
      const session = await stripe.checkout.sessions.retrieve(sessionId)
      // Save subscription state
      if (session.payment_status === 'paid' && session.metadata?.userId) {
        await db.collection('users').updateOne(
          { id: session.metadata.userId },
          {
            $set: {
              stripeCustomerId: session.customer,
              subscription: {
                stripeSubscriptionId: session.subscription,
                planId: session.metadata.planId,
                status: 'active',
                updatedAt: new Date(),
              },
            },
          }
        )
      }
      return json({
        status: session.payment_status,
        amount: session.amount_total,
        customer_email: session.customer_email,
        planId: session.metadata?.planId,
      })
    }

    // ============ ADMIN ============
    if (route === '/admin/stats' && method === 'GET') {
      const u = getCurrentUserFromRequest(request)
      if (!u || u.role !== 'admin') return json({ error: 'Forbidden' }, { status: 403 })
      const users = await db.collection('users').countDocuments()
      const rentals = await db.collection('rentals').countDocuments()
      const listings = await db.collection('gpu_listings').countDocuments()
      const revenue = await db.collection('rentals').aggregate([
        { $group: { _id: null, total: { $sum: '$totalCost' } } }
      ]).toArray()
      const subs = await db.collection('users').countDocuments({ 'subscription.status': 'active' })
      return json({
        users,
        rentals,
        listings,
        revenue: revenue[0]?.total || 0,
        subscriptions: subs,
      })
    }

    if (route === '/admin/users' && method === 'GET') {
      const u = getCurrentUserFromRequest(request)
      if (!u || u.role !== 'admin') return json({ error: 'Forbidden' }, { status: 403 })
      const users = await db.collection('users').find({}).limit(200).toArray()
      return json({ users: users.map(({ _id, password, ...r }) => r) })
    }

    return json({ error: `Route ${route} not found` }, { status: 404 })
  } catch (err) {
    console.error('API Error:', err)
    return json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
