import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import DesktopSidebar from '../components/layout/DesktopSidebar'
import TabletNavRail from '../components/layout/TabletNavRail'
import SummaryCard from '../components/dashboard/SummaryCard'
import QuickActions from '../components/dashboard/QuickActions'
import AiQuickAddBar from '../components/dashboard/AiQuickAddBar'
import AiMiniDock from '../components/dashboard/AiMiniDock'
import PlanningBentoGrid from '../components/dashboard/PlanningBentoGrid'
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
import AiChatDrawer from '../components/ai/AiChatDrawer'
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
  const [historySearch, setHistorySearch] = useState('')
  const [dataVersion, setDataVersion] = useState(0)
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1')
  const [txModal, setTxModal] = useState({
    open: false,
    type: 'expense',
    initialTab: 'manual',
    initialAiText: '',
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
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [pinModal, setPinModal] = useState({ open: false, mode: 'enable' })
  const [aiMessages, setAiMessages] = useState([])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  const openTx = useCallback(
    (type = 'expense', initialTab = 'manual', initialAiText = '') =>
      setTxModal({ open: true, type, initialTab, initialAiText, transaction: null }),
    [],
  )

  const anyOverlayOpen =
    txModal.open ||
    Boolean(syncWallet) ||
    walletModal.open ||
    transferOpen ||
    createGoalOpen ||
    Boolean(addSavingsGoal) ||
    createDebtOpen ||
    Boolean(settleDebt) ||
    createBillOpen ||
    Boolean(payBill) ||
    categoriesOpen ||
    budgetOpen ||
    settingsOpen ||
    aiDrawerOpen ||
    pinModal.open

  // Desktop keyboard shortcuts: Ctrl+K / K -> AI Quick-Add, N -> New Transaction
  useEffect(() => {
    function onKeyDown(e) {
      const target = e.target
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openTx('expense', 'ai')
        return
      }

      if (isTyping || anyOverlayOpen || e.ctrlKey || e.metaKey || e.altKey) return

      const key = e.key.toLowerCase()
      if (key === 'k') {
        e.preventDefault()
        openTx('expense', 'ai')
      } else if (key === 'n') {
        e.preventDefault()
        openTx('expense', 'manual')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [anyOverlayOpen, openTx])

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

  const openEditTx = (transaction) =>
    setTxModal({
      open: true,
      type: transaction.type || 'expense',
      initialTab: 'manual',
      initialAiText: '',
      transaction,
    })

  const openSavingsHub = (sub = 'goals') => {
    setSavingsSubTab(sub)
    setTab('savings')
  }

  const handleQuickSearch = (query) => {
    setHistorySearch(query)
    setTab('history')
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
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F4F4F5] dark:bg-[#09090B]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px]">
        {/* Column 1: Desktop Left Sidebar (260px) */}
        <DesktopSidebar
          activeTab={tab}
          savingsSubTab={savingsSubTab}
          onTabChange={setTab}
          onOpenSavingsSubTab={openSavingsHub}
          onAdd={() => openTx('expense', 'manual')}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenBudget={() => setBudgetOpen(true)}
          monthlyBudget={monthlyBudget}
          currentExpense={monthly.expense}
          unpaidDebtsCount={unpaidDebtsCount}
          unpaidBillsCount={unpaidBillsCount}
          hidden={hidden}
        />

        {/* Tablet & Smart TV Left Icon Rail (76px) */}
        <TabletNavRail
          activeTab={tab}
          savingsSubTab={savingsSubTab}
          onTabChange={setTab}
          onOpenSavingsSubTab={openSavingsHub}
          onAdd={() => openTx('expense', 'manual')}
          onOpenSettings={() => setSettingsOpen(true)}
          moreBadgeCount={unpaidDebtsCount + dueBillsCount}
        />

        {/* Main Fluid Workspace */}
        <main className="min-w-0 flex-1 pb-28 md:pb-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={TAB_TRANSITION}
            >
              {tab === 'home' && (
                <div className="p-4 md:p-6 lg:p-8">
                  <Header
                    onOpenSettings={() => setSettingsOpen(true)}
                    dueBillsCount={dueBillsCount}
                    onOpenBills={() => openSavingsHub('bills')}
                    onQuickSearch={handleQuickSearch}
                    onOpenAiQuickAdd={() => openTx('expense', 'ai')}
                    onOpenAiDrawer={() => setAiDrawerOpen(true)}
                  />

                  <div className="mt-4 grid grid-cols-1 gap-5 md:mt-5 md:grid-cols-2 md:gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]">
                    {/* Column 2: Middle Fluid Workspace */}
                    <div className="min-w-0 space-y-5 md:space-y-6">
                      <BillReminderBanner
                        bills={recurringBills}
                        hidden={hidden}
                        onPayBill={setPayBill}
                        onOpenBills={() => openSavingsHub('bills')}
                      />

                      {/* Row 1: Hero Card + 3 Bento Stats + Action Dock + Safe-to-Spend */}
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

                      {/* Mobile-only quick strips (Tablet/Desktop use Right Panel AI Dock & Planning Bento) */}
                      <div className="space-y-3 md:hidden">
                        <AiQuickAddBar onOpenAiText={() => openTx('expense', 'ai')} />
                        <MoreShortcutsBar
                          unpaidDebtsCount={unpaidDebtsCount}
                          unpaidBillsCount={unpaidBillsCount}
                          onOpenDebts={() => openSavingsHub('debts')}
                          onOpenBills={() => openSavingsHub('bills')}
                        />
                      </div>

                      {/* Mobile-only Wallets & Savings Banner placement */}
                      <div className="space-y-5 md:hidden">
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
                      </div>

                      {/* Safe-to-Spend Budget & Financial Health Score */}
                      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        <BudgetCard
                          monthlyBudget={monthlyBudget}
                          currentExpense={monthly.expense}
                          loading={loading}
                          hidden={hidden}
                          onEditBudget={() => setBudgetOpen(true)}
                        />
                        <div className={monthlyBudget <= 0 ? 'xl:col-span-2' : ''}>
                          <HealthScoreCard
                            monthly={monthly}
                            totalBalance={totalBalance}
                            totalSaved={totalSaved}
                            monthlyBudget={monthlyBudget}
                            loading={loading}
                            onOpenBudget={() => setBudgetOpen(true)}
                          />
                        </div>
                      </div>

                      {/* Row 2: Side-by-side 6-Month Chart & Category Breakdown on Desktop */}
                      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:gap-6">
                        <MonthlyChart series={monthlySeries} loading={loading} hidden={hidden} />
                        <CategoryBreakdown
                          breakdown={categoryBreakdown}
                          loading={loading}
                          hidden={hidden}
                        />
                      </div>

                      {/* Row 3: Modular Bento Grid (Tabungan + Tagihan + Utang & Piutang) on Tablet/Desktop */}
                      <div className="hidden md:block">
                        <PlanningBentoGrid
                          goals={savingsGoals}
                          debts={debts}
                          bills={recurringBills}
                          hidden={hidden}
                          onOpenSavingsSubTab={openSavingsHub}
                          onCreateGoal={() => setCreateGoalOpen(true)}
                          onPayBill={setPayBill}
                          onSettleDebt={setSettleDebt}
                        />
                      </div>
                    </div>

                    {/* Column 3: Right Panel (340px-360px on Desktop, Col 2 on Tablet) */}
                    <div className="min-w-0 space-y-5 md:space-y-6">
                      <div className="hidden md:block">
                        <WalletSection
                          wallets={wallets}
                          loading={loading}
                          hidden={hidden}
                          onSyncBalance={setSyncWallet}
                          onTransfer={() => setTransferOpen(true)}
                          onManage={() => setWalletModal({ open: true, mode: 'manage' })}
                          onCreate={openCreateWallet}
                        />
                      </div>

                      <div className="hidden md:block">
                        <AiMiniDock
                          onSubmitAiText={(text) => openTx('expense', 'ai', text)}
                          onOpenScan={() => openTx('expense', 'scan')}
                          onOpenChatDrawer={() => setAiDrawerOpen(true)}
                        />
                      </div>

                      <RecentTransactions
                        transactions={transactions}
                        loading={loading}
                        onEdit={openEditTx}
                        onChanged={handleDataChanged}
                        onSeeAll={() => setTab('history')}
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === 'history' && (
                <HistoryPage
                  wallets={wallets}
                  version={dataVersion}
                  initialSearch={historySearch}
                  onClearInitialSearch={() => setHistorySearch('')}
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
        </main>
      </div>

      {/* Mobile Floating Capsule Bottom Nav (< 768px) */}
      <BottomNav
        activeTab={tab}
        onTabChange={setTab}
        onAdd={() => openTx('expense', 'manual')}
        isAddOpen={txModal.open}
      />

      {/* Adaptive Modals & Right-Side Slide-Over Drawers */}
      <TransactionModal
        open={txModal.open}
        initialType={txModal.type}
        initialTab={txModal.initialTab}
        initialAiText={txModal.initialAiText}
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
      <AiChatDrawer
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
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
      <PinSetupModal
        open={pinModal.open}
        mode={pinModal.mode}
        onClose={() => setPinModal((m) => ({ ...m, open: false }))}
        onChanged={onPinStatusChange}
      />
    </div>
  )
}
