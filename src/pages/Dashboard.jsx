import { useCallback, useState } from 'react'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import SummaryCard from '../components/dashboard/SummaryCard'
import QuickActions from '../components/dashboard/QuickActions'
import WalletSection from '../components/wallets/WalletSection'
import SyncBalanceModal from '../components/wallets/SyncBalanceModal'
import ManageWalletsModal from '../components/wallets/ManageWalletsModal'
import TransactionModal from '../components/transactions/TransactionModal'
import RecentTransactions from '../components/transactions/RecentTransactions'
import { useAuth } from '../context/AuthContext'
import { useFinanceData } from '../hooks/useFinanceData'

const HIDE_KEY = 'dompetku:hideBalance'

export default function Dashboard() {
  const { user } = useAuth()
  const { wallets, transactions, monthly, totalBalance, loading, refresh } = useFinanceData(user?.id)

  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1')
  const [txModal, setTxModal] = useState({ open: false, type: 'expense' })
  const [syncWallet, setSyncWallet] = useState(null)
  const [walletModal, setWalletModal] = useState({ open: false, mode: 'manage' })

  const silentRefresh = useCallback(() => refresh({ silent: true }), [refresh])

  const toggleHidden = () =>
    setHidden((h) => {
      localStorage.setItem(HIDE_KEY, h ? '0' : '1')
      return !h
    })

  const openTx = (type) => setTxModal({ open: true, type })
  const openCreateWallet = () => {
    setTxModal((m) => ({ ...m, open: false }))
    setWalletModal({ open: true, mode: 'create' })
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-gray-50 pb-24">
      <Header />
      <SummaryCard
        totalBalance={totalBalance}
        monthly={monthly}
        loading={loading}
        hidden={hidden}
        onToggleHidden={toggleHidden}
      />
      <QuickActions onExpense={() => openTx('expense')} onIncome={() => openTx('income')} />
      <WalletSection
        wallets={wallets}
        loading={loading}
        hidden={hidden}
        onSyncBalance={setSyncWallet}
        onManage={() => setWalletModal({ open: true, mode: 'manage' })}
        onCreate={openCreateWallet}
      />
      <RecentTransactions transactions={transactions} loading={loading} onChanged={silentRefresh} />

      <BottomNav onAdd={() => openTx('expense')} />

      <TransactionModal
        open={txModal.open}
        initialType={txModal.type}
        wallets={wallets}
        onClose={() => setTxModal((m) => ({ ...m, open: false }))}
        onSaved={silentRefresh}
        onCreateWallet={openCreateWallet}
      />
      <SyncBalanceModal wallet={syncWallet} onClose={() => setSyncWallet(null)} onSaved={silentRefresh} />
      <ManageWalletsModal
        open={walletModal.open}
        mode={walletModal.mode}
        wallets={wallets}
        onClose={() => setWalletModal((m) => ({ ...m, open: false }))}
        onChanged={silentRefresh}
      />
    </div>
  )
}
