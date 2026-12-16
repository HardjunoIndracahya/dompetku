import { motion } from 'framer-motion'
import { ArrowLeftRight, Plus, Wallet } from 'lucide-react'
import WalletCard from './WalletCard'
import Skeleton from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'
import { SPRING_SNAPPY } from '../../lib/motion'

export function SectionHeader({ title, action }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <h2 className="text-sm font-bold tracking-tight text-zinc-900 md:text-base dark:text-zinc-100">
        {title}
      </h2>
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
    <section>
      <SectionHeader
        title="Dompet Saya"
        action={
          <div className="flex items-center gap-2.5">
            {wallets.length >= 1 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={onTransfer}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-500/15 dark:text-indigo-400"
              >
                <ArrowLeftRight className="h-3 w-3" />
                Pindah Saldo
              </motion.button>
            )}
            <button
              onClick={onManage}
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Atur
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-hidden px-4 md:mx-0 md:px-0">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-44 shrink-0 rounded-2xl border border-zinc-200/80 bg-white/80 p-3.5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70"
            >
              <Skeleton className="h-8 w-8" />
              <Skeleton className="mt-4 h-3 w-16" />
              <Skeleton className="mt-1.5 h-5 w-28" />
              <Skeleton className="mt-3 h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : wallets.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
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
        <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto scroll-px-4 px-4 py-1 md:mx-0 md:scroll-px-0 md:px-0">
          {wallets.map((w) => (
            <WalletCard key={w.id} wallet={w} hidden={hidden} onSyncBalance={onSyncBalance} />
          ))}
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={onCreate}
            className="flex w-28 shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-zinc-300 bg-white/40 text-xs font-semibold text-zinc-500 transition-colors hover:border-indigo-500 hover:text-indigo-600 dark:border-white/15 dark:bg-zinc-900/40 dark:text-zinc-400 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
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
