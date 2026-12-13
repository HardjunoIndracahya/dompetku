import { motion } from 'framer-motion'
import { ArrowLeftRight, Plus, Wallet } from 'lucide-react'
import WalletCard from './WalletCard'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'
import { SPRING_SNAPPY } from '../../lib/motion'

export function SectionHeader({ title, action }) {
  return (
    <div className="mb-2.5 flex items-center justify-between px-4">
      <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">{title}</h2>
      {action}
    </div>
  )
}

export default function WalletSection({
  wallets,
  loading,
  hidden,
  onSyncBalance,
  onTransfer,
  onManage,
  onCreate,
}) {
  return (
    <section className="mt-6">
      <SectionHeader
        title="Dompet"
        action={
          <div className="flex items-center gap-3">
            {wallets.length >= 1 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={onTransfer}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 transition-colors hover:bg-brand-100 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <ArrowLeftRight className="h-3 w-3" />
                Pindah Saldo
              </motion.button>
            )}
            <button
              onClick={onManage}
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-emerald-400"
            >
              Atur
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="no-scrollbar flex gap-2.5 overflow-hidden px-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-36 shrink-0 rounded-2xl border border-gray-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <Skeleton className="h-8 w-8" />
              <Skeleton className="mt-3 h-3 w-16" />
              <Skeleton className="mt-1.5 h-4 w-24" />
              <Skeleton className="mt-2.5 h-3 w-20" />
            </div>
          ))}
        </div>
      ) : wallets.length === 0 ? (
        <div className="mx-4 rounded-2xl border border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900">
          <EmptyState
            icon={Wallet}
            title="Belum ada dompet"
            description="Tambahkan dompet pertamamu, misalnya Tunai atau rekening bank."
            action={
              <Button onClick={onCreate} className="py-2.5">
                <Plus className="h-4 w-4" /> Tambah dompet
              </Button>
            }
          />
        </div>
      ) : (
        <div className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto scroll-px-4 px-4 py-1">
          {wallets.map((w) => (
            <WalletCard key={w.id} wallet={w} hidden={hidden} onSyncBalance={onSyncBalance} />
          ))}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={onCreate}
            className="flex w-24 shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-gray-200 text-xs font-semibold text-gray-500 transition-colors hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            aria-label="Tambah dompet"
          >
            <Plus className="h-5 w-5" />
            Tambah
          </motion.button>
        </div>
      )}
    </section>
  )
}
