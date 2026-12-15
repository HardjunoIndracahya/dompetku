import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import SummaryCard from '../components/dashboard/SummaryCard'
import QuickActions from '../components/dashboard/QuickActions'
import AiQuickAddBar from '../components/dashboard/AiQuickAddBar'
import MoreShortcutsBar from '../components/dashboard/MoreShortcutsBar'
import BillReminderBanner from '../components/bills/BillReminderBanner'
import BudgetCard from '../components/dashboard/BudgetCard'
import HealthScoreCard from '../components/dashboard/HealthScoreCard'
import CategoryBreakdown from '../components/dashboard/CategoryBreakdown'
import MonthlyChart from '../components/dashboard/MonthlyChart'
import WalletSection from '../components/wallets/WalletSection'
import SyncBalanceModal from '../components/wallets/SyncBalanceModal'
import ManageWalletsModal from '../components/wallets/ManageWalletsModal'
import TransferModal from '../components/wallets/TransferModal'
import SavingsBanner from '../components/savings/SavingsBanner'
import CreateGoalModal from '../components/savings/CreateGoalModal'
import AddSavingsModal from '../components/savings/AddSavingsModal'
import CreateDebtModal from '../components/debts/CreateDebtModal'
import SettleDebtModal from '../components/debts/SettleDebtModal'
import CreateBillModal from '../components/bills/CreateBillModal'
import PayBillModal from '../components/bills/PayBillModal'
import ManageCategoriesModal from '../components/categories/ManageCategoriesModal'
import BudgetModal from '../components/budget/BudgetModal'
import SettingsDrawer from '../components/settings/SettingsDrawer'
import PinSetupModal from '../components/security/PinSetupModal'
import TransactionModal from '../components/transactions/TransactionModal'
import RecentTransactions from '../components/transactions/RecentTransactions'
import HistoryPage from './HistoryPage'
import SavingsPage from './SavingsPage'
import AIPage from './AIPage'
import { useAuth } from '../context/AuthContext'
import { useFinanceData } from '../hooks/useFinanceData'
import { getBillDueInfo } from '../utils/finance'
import { TAB_TRANSITION } from '../lib/motion'

const HIDE_KEY = 'dompetku:hideBalance'

export default function Dashboard({ pinEnabled = false, onPinStatusChange }) {
  const { user, monthlyBudget, debts, recurringBills } = useAuth()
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
  const [savingsSubTab, setSavingsSubTab] = useState('goals')
  const [dataVersion, setDataVersion] = useState(0)
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1')
  const [txModal, setTxModal] = useState({
    open: false,
    type: 'expense',
    initialTab: 'manual',
    transaction: null,
  })
  const [syncWallet, setSyncWallet] = useState(null)
  const [walletModal, setWalletModal] = useState({ open: false, mode: 'manage' })
  const [transferOpen, setTransferOpen] = useState(false)
  const [createGoalOpen, setCreateGoalOpen] = useState(false)
  const [addSavingsGoal, setAddSavingsGoal] = useState(null)
  const [createDebtOpen, setCreateDebtOpen] = useState(false)
  const [settleDebt, setSettleDebt] = useState(null)
  const [createBillOpen, setCreateBillOpen] = useState(false)
  const [payBill, setPayBill] = useState(null)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pinModal, setPinModal] = useState({ open: false, mode: 'enable' })
  const [aiMessages, setAiMessages] = useState([])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  const unpaidDebtsCount = useMemo(() => debts.filter((d) => !d.isPaid).length, [debts])
  const { unpaidBillsCount, dueBillsCount } = useMemo(() => {
    const now = new Date()
    let unpaid = 0
    let dueSoon = 0
    for (const b of recurringBills) {
      const info = getBillDueInfo(b, now)
      if (!info.isPaidThisMonth) unpaid += 1
      if (info.isDueSoon) dueSoon += 1
    }
    return { unpaidBillsCount: unpaid, dueBillsCount: dueSoon }
  }, [recurringBills])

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

  const openTx = (type = 'expense', initialTab = 'manual') =>
    setTxModal({ open: true, type, initialTab, transaction: null })

  const openEditTx = (transaction) =>
    setTxModal({
      open: true,
      type: transaction.type || 'expense',
      initialTab: 'manual',
      transaction,
    })

  const openSavingsHub = (sub = 'goals') => {
    setSavingsSubTab(sub)
    setTab('savings')
  }

  const openCreateWallet = () => {
    setTxModal((m) => ({ ...m, open: false }))
    setTransferOpen(false)
    setAddSavingsGoal(null)
    setSettleDebt(null)
    setPayBill(null)
    setWalletModal({ open: true, mode: 'create' })
  }

  return (
    <div className="mx-auto min-h-screen max-w-md overflow-x-hidden bg-[#F4F4F5] pb-28 dark:bg-[#09090B]">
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
              <Header
                onOpenSettings={() => setSettingsOpen(true)}
                dueBillsCount={dueBillsCount}
                onOpenBills={() => openSavingsHub('bills')}
              />
              <SummaryCard
                totalBalance={totalBalance}
                totalSaved={totalSaved}
                monthly={monthly}
                loading={loading}
                hidden={hidden}
                onToggleHidden={toggleHidden}
              />
              <QuickActions
                onExpense={() => openTx('expense', 'manual')}
                onIncome={() => openTx('income', 'manual')}
                onTransfer={() => setTransferOpen(true)}
                onScanAI={() => openTx('expense', 'scan')}
                onAskAI={() => setTab('ai')}
              />
              <AiQuickAddBar onOpenAiText={() => openTx('expense', 'ai')} />
              <MoreShortcutsBar
                unpaidDebtsCount={unpaidDebtsCount}
                unpaidBillsCount={unpaidBillsCount}
                onOpenDebts={() => openSavingsHub('debts')}
                onOpenBills={() => openSavingsHub('bills')}
              />
              <BillReminderBanner
                bills={recurringBills}
                hidden={hidden}
                onPayBill={setPayBill}
                onOpenBills={() => openSavingsHub('bills')}
              />
              <WalletSection
                wallets={wallets}
                loading={loading}
                hidden={hidden}
                onSyncBalance={setSyncWallet}
                onTransfer={() => setTransferOpen(true)}
                onManage={() => setWalletModal({ open: true, mode: 'manage' })}
                onCreate={openCreateWallet}
              />
              <SavingsBanner
                goals={savingsGoals}
                totalSaved={totalSaved}
                hidden={hidden}
                onOpenTab={() => openSavingsHub('goals')}
                onCreate={() => setCreateGoalOpen(true)}
              />
              <BudgetCard
                monthlyBudget={monthlyBudget}
                currentExpense={monthly.expense}
                loading={loading}
                hidden={hidden}
                onEditBudget={() => setBudgetOpen(true)}
              />
              <HealthScoreCard
                monthly={monthly}
                totalBalance={totalBalance}
                totalSaved={totalSaved}
                monthlyBudget={monthlyBudget}
                loading={loading}
                onOpenBudget={() => setBudgetOpen(true)}
              />
              <CategoryBreakdown breakdown={categoryBreakdown} loading={loading} hidden={hidden} />
              <MonthlyChart series={monthlySeries} loading={loading} hidden={hidden} />
              <RecentTransactions
                transactions={transactions}
                loading={loading}
                onEdit={openEditTx}
                onChanged={handleDataChanged}
                onSeeAll={() => setTab('history')}
              />
            </>
          )}

          {tab === 'history' && (
            <HistoryPage
              wallets={wallets}
              version={dataVersion}
              onEdit={openEditTx}
              onChanged={refreshHome}
            />
          )}

          {tab === 'savings' && (
            <SavingsPage
              subTab={savingsSubTab}
              onSubTabChange={setSavingsSubTab}
              goals={savingsGoals}
              totalSaved={totalSaved}
              loading={loading}
              hidden={hidden}
              onCreateGoal={() => setCreateGoalOpen(true)}
              onAddFunds={setAddSavingsGoal}
              onCreateDebt={() => setCreateDebtOpen(true)}
              onSettleDebt={setSettleDebt}
              onCreateBill={() => setCreateBillOpen(true)}
              onPayBill={setPayBill}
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
              monthlyBudget={monthlyBudget}
              debts={debts}
              recurringBills={recurringBills}
              messages={aiMessages}
              onMessagesChange={setAiMessages}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <BottomNav
        activeTab={tab}
        onTabChange={setTab}
        onAdd={() => openTx('expense', 'manual')}
        isAddOpen={txModal.open}
      />

      <TransactionModal
        open={txModal.open}
        initialType={txModal.type}
        initialTab={txModal.initialTab}
        transaction={txModal.transaction}
        wallets={wallets}
        onClose={() => setTxModal((m) => ({ ...m, open: false }))}
        onSaved={handleDataChanged}
        onCreateWallet={openCreateWallet}
      />
      <TransferModal
        open={transferOpen}
        wallets={wallets}
        onClose={() => setTransferOpen(false)}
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
      <CreateDebtModal open={createDebtOpen} onClose={() => setCreateDebtOpen(false)} />
      <SettleDebtModal
        debt={settleDebt}
        wallets={wallets}
        onClose={() => setSettleDebt(null)}
        onSettled={handleDataChanged}
        onCreateWallet={openCreateWallet}
      />
      <CreateBillModal open={createBillOpen} onClose={() => setCreateBillOpen(false)} />
      <PayBillModal
        bill={payBill}
        wallets={wallets}
        onClose={() => setPayBill(null)}
        onPaid={handleDataChanged}
        onCreateWallet={openCreateWallet}
      />
      <ManageCategoriesModal open={categoriesOpen} onClose={() => setCategoriesOpen(false)} />
      <BudgetModal open={budgetOpen} onClose={() => setBudgetOpen(false)} />
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        pinEnabled={pinEnabled}
        onOpenPinSetup={(mode) => setPinModal({ open: true, mode })}
        onOpenBudget={() => setBudgetOpen(true)}
        onOpenCategories={() => setCategoriesOpen(true)}
        onOpenBills={() => openSavingsHub('bills')}
      />
      <PinSetupModal
        open={pinModal.open}
        mode={pinModal.mode}
        onClose={() => setPinModal((m) => ({ ...m, open: false }))}
        onChanged={onPinStatusChange}
      />
    </div>
  )
}
