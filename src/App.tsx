import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import {
  LayoutDashboard,
  ArrowLeftRight,
  FileText,
  Users,
  Settings,
  Bell,
  Search,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  Sparkles,
  MoreHorizontal,
  Menu,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type Business = {
  id: string
  business_name: string
  business_type: string
  currency: string
  created_by: string
  created_at: string
}

type Transaction = {
  id: string
  business_id: string
  transaction_type: 'income' | 'expense'
  category: string
  description: string
  amount: number
  transaction_date: string
  created_by: string
  created_at: string
}

const weeklyData = [
  { day: 'Mon', income: 5200, expenses: 2100 },
  { day: 'Tue', income: 6800, expenses: 3200 },
  { day: 'Wed', income: 4300, expenses: 1800 },
  { day: 'Thu', income: 7900, expenses: 3600 },
  { day: 'Fri', income: 6100, expenses: 2700 },
  { day: 'Sat', income: 9200, expenses: 4100 },
  { day: 'Sun', income: 6300, expenses: 2400 },
]


const invoices = [
  { client: 'Mpho Trading', number: 'INV-0012', due: '28 Nov 2026', amount: 3200, status: 'Unpaid' },
  { client: 'Lerato Designs', number: 'INV-0011', due: '22 Nov 2026', amount: 1850, status: 'Overdue' },
  { client: 'Kasi Events', number: 'INV-0010', due: '30 Nov 2026', amount: 4500, status: 'Paid' },
]

const money = (amount: number) =>
  `R${amount.toLocaleString('en-ZA')}`

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isRegistering, setIsRegistering] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [businessType, setBusinessType] = useState('Retail')
  const [businessError, setBusinessError] = useState('')
  const [businessLoading, setBusinessLoading] = useState(false)
  const [business, setBusiness] = useState<Business | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [showTransactionForm, setShowTransactionForm] = useState(false)
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('income')
  const [transactionDescription, setTransactionDescription] = useState('')
  const [transactionCategory, setTransactionCategory] = useState('Sales')
  const [transactionAmount, setTransactionAmount] = useState('')
  const [transactionDate, setTransactionDate] = useState(
  new Date().toISOString().split('T')[0])
  const [transactionError, setTransactionError] = useState('')
  const [transactionLoading, setTransactionLoading] = useState(false)
  const [businessFetchLoading, setBusinessFetchLoading] = useState(true)

  
  // 1. Authentication session listener
  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  // 2. Load the logged-in user's business
  useEffect(() => {
    const loadBusiness = async () => {
      if (!session?.user.id) {
        setBusiness(null)
        setBusinessFetchLoading(false)
        return
      }

      setBusinessFetchLoading(true)

      const { data: membership, error: membershipError } = await supabase
        .from('business_members')
        .select('business_id')
        .eq('user_id', session.user.id)
        .limit(1)
        .maybeSingle()

      if (membershipError) {
        setBusinessError(membershipError.message)
        setBusiness(null)
        setBusinessFetchLoading(false)
        return
      }

      if (!membership) {
        setBusiness(null)
        setBusinessFetchLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', membership.business_id)
        .maybeSingle()

      if (error) {
        setBusinessError(error.message)
        setBusiness(null)
      } else {
        setBusiness(data)
        setBusinessError('')
      }

      setBusinessFetchLoading(false)
    }

    loadBusiness()
  }, [session])

  
// Load transactions belonging to the selected business
useEffect(() => {
  const loadTransactions = async () => {
    if (!business?.id) {
      setTransactions([])
      return
    }

    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('business_id', business.id)
      .order('transaction_date', { ascending: false })

    if (error) {
      console.error('Error loading transactions:', error.message)
      return
    }

    setTransactions(data || [])
  }

  loadTransactions()
}, [business])

  
const handleAddTransaction = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()
  setTransactionError('')

  if (!business?.id || !session?.user.id) {
    setTransactionError('Please register a business before adding transactions.')
    return
  }

  const amount = Number(transactionAmount)

  if (!transactionDescription.trim() || !transactionCategory.trim()) {
    setTransactionError('Please complete all transaction fields.')
    return
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    setTransactionError('Please enter a valid amount greater than zero.')
    return
  }

  setTransactionLoading(true)

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      business_id: business.id,
      transaction_type: transactionType,
      category: transactionCategory,
      description: transactionDescription.trim(),
      amount,
      transaction_date: transactionDate,
      created_by: session.user.id,
    })
    .select()
    .single()

  setTransactionLoading(false)

  if (error) {
    setTransactionError(error.message)
    return
  }

  setTransactions((current) => [data, ...current])
  setTransactionDescription('')
  setTransactionCategory('Sales')
  setTransactionAmount('')
  setTransactionDate(new Date().toISOString().split('T')[0])
  setTransactionType('income')
  setShowTransactionForm(false)
}

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    setAuthMessage('')

    if (isRegistering) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        setAuthError(error.message)
      } else {
        setAuthMessage('Account created! Check your email to confirm your account before logging in.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) setAuthError(error.message)
    }
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(error.message)
    }

   
const handleCreateBusiness = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()
  setBusinessError('')

  if (!session?.user.id) {
    setBusinessError('Your session has expired. Please sign in again.')
    return
  }

  setBusinessLoading(true)

  const { data: authData, error: authError } =
    await supabase.auth.getUser()

  console.log('Authenticated user:', session.user.id)
  console.log('Supabase authenticated user:', authData.user?.id)

  if (authError || authData.user?.id !== session.user.id) {
    setBusinessError('Authentication mismatch. Please sign in again.')
    setBusinessLoading(false)
    return
  }

  const { data, error } = await supabase
    .from('businesses')
    .insert({
      business_name: businessName,
      business_type: businessType,
      currency: 'ZAR',
      created_by: session.user.id,
    })
    .select()
    .single()

  setBusinessLoading(false)

if (error) {
  console.error('BUSINESS INSERT ERROR:', {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  })

  setBusinessError(error.message)
  return
}

  setBusiness(data)
  setBusinessName('')
  setBusinessError('')
}


  if (loading) {
    return <div className="p-10 text-center">Loading KasiCash AI...</div>
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-600 text-2xl font-bold text-white">
              K
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              KasiCash <span className="text-emerald-600">AI</span>
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Know your numbers. Grow your business.
            </p>
          </div>

          <h2 className="mb-5 text-xl font-semibold text-slate-800">
            {isRegistering ? 'Create your account' : 'Welcome back'}
          </h2>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                placeholder="At least 6 characters"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {authError}
              </p>
            )}

            {authMessage && (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                {authMessage}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              {isRegistering ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering)
                setAuthError('')
                setAuthMessage('')
              }}
              className="font-semibold text-emerald-600"
            >
              {isRegistering ? 'Sign in' : 'Register'}
            </button>
          </p>
        </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">

    {showTransactionForm && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
        <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Add transaction
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Record income or an expense for your business.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTransactionForm(false)}
              className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleAddTransaction} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Transaction type
              </label>
              <select
                value={transactionType}
                onChange={(e) =>
                  setTransactionType(e.target.value as 'income' | 'expense')
                }
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <input
                type="text"
                value={transactionDescription}
                onChange={(e) => setTransactionDescription(e.target.value)}
                placeholder="e.g. Customer payment"
                required
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Category
              </label>
              <input
                type="text"
                value={transactionCategory}
                onChange={(e) => setTransactionCategory(e.target.value)}
                placeholder="e.g. Sales, Rent, Transport"
                required
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Amount (R)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={transactionAmount}
                onChange={(e) => setTransactionAmount(e.target.value)}
                placeholder="e.g. 500"
                required
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Transaction date
              </label>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-500"
              />
            </div>

            {transactionError && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {transactionError}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowTransactionForm(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={transactionLoading}
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {transactionLoading ? 'Saving...' : 'Save transaction'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-7 lg:flex">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white">
              K
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">KasiCash <span className="text-emerald-600">AI</span></h1>
              <p className="text-xs text-slate-400">Smart business finance</p>
            </div>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {[
              { label: 'Dashboard', icon: LayoutDashboard, active: true },
              { label: 'Transactions', icon: ArrowLeftRight },
              { label: 'Invoices', icon: FileText },
              { label: 'Customers', icon: Users },
            ].map(({ label, icon: Icon, active }) => (
              <div
                key={label}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Icon size={19} />
                {label}
              </div>
            ))}
          </nav>

          <div className="mt-auto">
            <div className="mb-5 rounded-2xl bg-emerald-50 p-4">
              <Sparkles className="mb-3 text-emerald-600" size={22} />
              <p className="font-semibold text-slate-800">Your business, smarter.</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Understand your numbers and make better decisions.
              </p>
            </div>
            <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 font-bold text-slate-600">
                TM
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">Business Owner</p>
                <p className="text-xs text-slate-400">Demo workspace</p>
              </div>
              <Settings size={18} className="text-slate-400" />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <Menu className="text-slate-500 lg:hidden" />
              <div>
                <p className="text-sm text-slate-400">Welcome back 👋</p>
                <h2 className="text-xl font-bold text-slate-900">Business overview</h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 md:flex">
                <Search size={17} className="text-slate-400" />
                <span className="text-sm text-slate-400">Search...</span>
              </div>
              <button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500">
                <Bell size={19} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500" />
              </button>
              
<button
  onClick={() => {
    setTransactionError('')
    setShowTransactionForm(true)
  }}
  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
>
  <Plus size={17} />
  <span className="hidden sm:inline">New transaction</span>
  <span className="sm:hidden">Add</span>
</button>

              <button
  onClick={handleLogout}
  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
>
  Sign out
</button>
            </div>
          </header>
{businessFetchLoading && (
  <div className="p-8 text-center text-gray-500">
    Loading your business...
  </div>
)}

{!businessFetchLoading && !business && (
  <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8 sm:py-16">
    <div className="mb-8 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
        <Wallet size={28} />
      </div>

      <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-emerald-700">
        Welcome to KasiCash AI
      </p>

      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Set up your business
      </h2>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
        Let's get your workspace ready. Add your business details to start
        managing your finances and understanding your numbers.
      </p>
    </div>

    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9">
      <div className="mb-7">
        <h3 className="text-lg font-bold text-slate-900">
          Business information
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          You can update your business details later.
        </p>
      </div>

      <form onSubmit={handleCreateBusiness} className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Business name
          </label>

          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Tshwarelo's Fashion"
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
          />

          <p className="mt-2 text-xs text-slate-400">
            Enter the name your customers know your business by.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Business type
          </label>

          <select
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
          >
            <option value="Retail">Retail</option>
            <option value="Salon & Beauty">Salon & Beauty</option>
            <option value="Food & Catering">Food & Catering</option>
            <option value="Fashion & Tailoring">Fashion & Tailoring</option>
            <option value="Professional Services">Professional Services</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {businessError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {businessError}
          </div>
        )}

        <button
          type="submit"
          disabled={businessLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {businessLoading ? 'Creating business...' : 'Create my business'}
        </button>
      </form>
    </div>

    <p className="mt-6 text-center text-xs text-slate-400">
      Your business workspace is private to your account.
    </p>
  </div>
)}

        {business && (
          <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your financial snapshot</h3>
                <p className="mt-1 text-sm text-slate-500">Here is how your business is performing.</p>
              </div>
              <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
                Demo data · November 2026
              </span>
            </div>

            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { title: 'Total income', amount: 'R45,800', change: '+12.5%', icon: TrendingUp, positive: true },
                { title: 'Total expenses', amount: 'R18,400', change: '+4.2%', icon: TrendingDown, positive: false },
                { title: 'Net profit', amount: 'R27,400', change: '+18.3%', icon: Wallet, positive: true },
                { title: 'Outstanding invoices', amount: 'R6,200', change: '3 invoices', icon: Receipt, positive: null },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">{item.title}</p>
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                      <item.icon size={20} />
                    </div>
                  </div>
                  <p className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{item.amount}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {item.positive === true && <span className="font-semibold text-emerald-600">{item.change} </span>}
                    {item.positive === false && <span className="font-semibold text-orange-500">{item.change} </span>}
                    {item.positive === null && <span className="font-semibold text-orange-500">{item.change} </span>}
                    {item.positive === null ? 'Need attention' : 'vs previous month'}
                  </p>
                </div>
              ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">Income vs expenses</h3>
                    <p className="mt-1 text-xs text-slate-400">Weekly financial performance · Demo data</p>
                  </div>
                  <div className="flex gap-4 text-xs font-medium">
                    <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Income</span>
                    <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-orange-400" /> Expenses</span>
                  </div>
                </div>
                <div className="mt-6 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyData}>
                      <defs>
                        <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#059669" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => `R${value / 1000}k`} />
                      <Tooltip formatter={(value) => money(Number(value))} />
                      <Area type="monotone" dataKey="income" stroke="#059669" strokeWidth={3} fill="url(#incomeFill)" />
                      <Area type="monotone" dataKey="expenses" stroke="#fb923c" strokeWidth={2} fill="none" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-slate-900">AI business insight</h3>
                <p className="mt-1 text-xs text-slate-400">Illustrative demo insight</p>
                <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <Sparkles size={24} />
                </div>
                <h4 className="mt-4 font-semibold text-slate-900">Your profit is growing!</h4>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your demo figures show income exceeding expenses. Keep monitoring stock and operating costs to protect your profit margin.
                </p>
                <div className="mt-5 rounded-xl bg-emerald-50 p-3">
                  <p className="text-xs font-semibold text-emerald-800">Suggested action</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-700">
                    Review your expenses weekly and follow up on unpaid invoices.
                  </p>
                </div>
              </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Recent transactions</h3>
                    <p className="mt-1 text-xs text-slate-400">Your latest business activity · Demo data</p>
                  </div>
                  <button className="text-xs font-semibold text-emerald-600">View all</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs text-slate-400">
                        <th className="pb-3 font-medium">Description</th>
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium">Amount</th>
                        <th className="pb-3 font-medium">Type</th>
                      </tr>
                    </thead>
<tbody>
  {transactions.map((transaction) => (
    <tr key={transaction.id} className="border-b border-slate-50">
      <td className="py-4">
        <p className="font-semibold text-slate-800">{transaction.description}</p>
        <p className="mt-1 text-xs text-slate-400">{transaction.category}</p>
      </td>

      <td className="py-4 text-xs text-slate-500">
        {new Date(transaction.transaction_date).toLocaleDateString('en-ZA')}
      </td>

      <td className={`py-4 font-semibold ${transaction.transaction_type === 'income' ? 'text-emerald-600' : 'text-slate-700'}`}>
        {transaction.transaction_type === 'income' ? '+' : '-'}{money(transaction.amount)}
      </td>

      <td className="py-4">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${transaction.transaction_type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'}`}>
          {transaction.transaction_type === 'income' ? 'Income' : 'Expense'}
        </span>
      </td>
    </tr>
  ))}

  {transactions.length === 0 && (
    <tr>
      <td colSpan={4} className="py-8 text-center text-sm text-slate-400">
        No transactions yet.
      </td>
    </tr>
  )}
</tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Invoices</h3>
                    <p className="mt-1 text-xs text-slate-400">Recent invoice activity</p>
                  </div>
                  <FileText className="text-slate-400" size={20} />
                </div>
                <div className="space-y-5">
                  {invoices.map((invoice) => (
                    <div key={invoice.number} className="border-b border-slate-100 pb-4 last:border-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{invoice.client}</p>
                          <p className="mt-1 text-xs text-slate-400">{invoice.number} · Due {invoice.due}</p>
                        </div>
                        <MoreHorizontal size={18} className="text-slate-400" />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <p className="font-bold text-slate-900">{money(invoice.amount)}</p>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          invoice.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' :
                          invoice.status === 'Overdue' ? 'bg-red-50 text-red-600' :
                          'bg-orange-50 text-orange-700'
                        }`}>{invoice.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="mt-2 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                  Manage invoices
                </button>
              </div>
            </section>

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400">
              <p>© 2026 KasiCash AI. Know your numbers. Grow your business.</p>
              <p>Built for South African small businesses 🇿🇦</p>
            </footer>
          </div>
        )}
        </main>
      </div>
    </div>
  )
}
export default App
