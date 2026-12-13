import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import SummaryCard from '../components/dashboard/SummaryCard'
import QuickActions from '../components/dashboard/QuickActions'
import CategoryBreakdown from '../components/dashboard/CategoryBreakdown'
import MonthlyChart from '../components/dashboard/MonthlyChart'
import WalletSection from '../components/wallets/WalletSection'
import SyncBalanceModal from '../components/wallets/SyncBalanceModal'
import ManageWalletsModal from '../components/wallets/ManageWalletsModal'
import SavingsBanner from '../components/savings/SavingsBanner'
import CreateGoalModal from '../components/savings/CreateGoalModal'
import AddSavingsModal from '../components/savings/AddSavingsModal'
import TransactionModal from '../components/transactions/TransactionModal'
import RecentTransactions from '../components/transactions/RecentTransactions'
import HistoryPage from './HistoryPage'
import SavingsPage from './SavingsPage'
import AIPage from './AIPage'
import { useAuth } from '../context/AuthContext'
import { useFinanceData } from '../hooks/useFinanceData'
import { TAB_TRANSITION } from '../lib/motion'

const HIDE_KEY = 'dompetku:hideBalance'

export default function Dashboard() {
  const { user } = useAuth()
  const {
    wallets,
    transactions,
    savingsGoals,
    monthly,
    monthlySeries,
    categoryBreakdown,
    totalBalance,
    totalSaved,
    loading,
    refresh,
  } = useFinanceData(user?.id)

  const [tab, setTab] = useState('home')
  const [dataVersion, setDataVersion] = useState(0)
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1')
  const [txModal, setTxModal] = useState({ open: false, type: 'expense' })
  const [syncWallet, setSyncWallet] = useState(null)
  const [walletModal, setWalletModal] = useState({ open: false, mode: 'manage' })
  const [createGoalOpen, setCreateGoalOpen] = useState(false)
  const [addSavingsGoal, setAddSavingsGoal] = useState(null)
  const [aiMessages, setAiMessages] = useState([])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  /** Called after any mutation: refresh home data and signal the history tab to re-fetch. */
  const handleDataChanged = useCallback(() => {
    refresh({ silent: true })
    setDataVersion((v) => v + 1)
  }, [refresh])

  /** Used by history-tab deletes (history reloads itself). */
  const refreshHome = useCallback(() => refresh({ silent: true }), [refresh])

  const toggleHidden = () =>
    setHidden((h) => {
      localStorage.setItem(HIDE_KEY, h ? '0' : '1')
      return !h
    })

  const openTx = (type) => setTxModal({ open: true, type })
  const openCreateWallet = () => {
    setTxModal((m) => ({ ...m, open: false }))
    setAddSavingsGoal(null)
    setWalletModal({ open: true, mode: 'create' })
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50 pb-24">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={TAB_TRANSITION}
        >
          {tab === 'home' && (
            <>
              <Header />
              <SummaryCard
                totalBalance={totalBalance}
                totalSaved={totalSaved}
                monthly={monthly}
                loading={loading}
                hidden={hidden}
                onToggleHidden={toggleHidden}
              />
              <QuickActions
                onExpense={() => openTx('expense')}
                onIncome={() => openTx('income')}
                onAskAI={() => setTab('ai')}
              />
              <WalletSection
                wallets={wallets}
                loading={loading}
                hidden={hidden}
                onSyncBalance={setSyncWallet}
                onManage={() => setWalletModal({ open: true, mode: 'manage' })}
                onCreate={openCreateWallet}
              />
              <SavingsBanner
                goals={savingsGoals}
                totalSaved={totalSaved}
                hidden={hidden}
                onOpenTab={() => setTab('savings')}
                onCreate={() => setCreateGoalOpen(true)}
              />
              <CategoryBreakdown breakdown={categoryBreakdown} loading={loading} hidden={hidden} />
              <MonthlyChart series={monthlySeries} loading={loading} hidden={hidden} />
              <RecentTransactions
                transactions={transactions}
                loading={loading}
                onChanged={handleDataChanged}
                onSeeAll={() => setTab('history')}
              />
            </>
          )}

          {tab === 'history' && (
            <HistoryPage wallets={wallets} version={dataVersion} onChanged={refreshHome} />
          )}

          {tab === 'savings' && (
            <SavingsPage
              goals={savingsGoals}
              totalSaved={totalSaved}
              loading={loading}
              hidden={hidden}
              onCreateGoal={() => setCreateGoalOpen(true)}
              onAddFunds={setAddSavingsGoal}
              onChanged={handleDataChanged}
            />
          )}

          {tab === 'ai' && (
            <AIPage
              wallets={wallets}
              totalBalance={totalBalance}
              monthly={monthly}
              categoryBreakdown={categoryBreakdown}
              savingsGoals={savingsGoals}
              totalSaved={totalSaved}
              messages={aiMessages}
              onMessagesChange={setAiMessages}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <BottomNav
        activeTab={tab}
        onTabChange={setTab}
        onAdd={() => openTx('expense')}
        isAddOpen={txModal.open}
      />

      <TransactionModal
        open={txModal.open}
        initialType={txModal.type}
        wallets={wallets}
        onClose={() => setTxModal((m) => ({ ...m, open: false }))}
        onSaved={handleDataChanged}
        onCreateWallet={openCreateWallet}
      />
      <SyncBalanceModal wallet={syncWallet} onClose={() => setSyncWallet(null)} onSaved={handleDataChanged} />
      <ManageWalletsModal
        open={walletModal.open}
        mode={walletModal.mode}
        wallets={wallets}
        onClose={() => setWalletModal((m) => ({ ...m, open: false }))}
        onChanged={handleDataChanged}
      />
      <CreateGoalModal
        open={createGoalOpen}
        onClose={() => setCreateGoalOpen(false)}
        onSaved={handleDataChanged}
      />
      <AddSavingsModal
        goal={addSavingsGoal}
        wallets={wallets}
        onClose={() => setAddSavingsGoal(null)}
        onSaved={handleDataChanged}
        onCreateWallet={openCreateWallet}
      />
    </div>
  )
}
