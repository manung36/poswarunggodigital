import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { Search, Plus, Eye, Printer } from 'lucide-react'
import { formatDate } from '@/lib/utils'


export default async function TransaksiPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch transactions
  const { data: transactions = [] } = await supabase
    .from('transactions')
    .select('*')
    .eq('kasir_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">Riwayat Transaksi</h1>
          <p className="mt-1 text-muted-foreground">Kelola dan lihat semua transaksi Anda</p>
        </div>
        <Link href="/dashboard/transaksi/baru">
          <Button className="gap-2 bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Transaksi Baru</span>
            <span className="sm:hidden">Baru</span>
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nomor invoice..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Transaksi</CardTitle>
          <CardDescription>
            Total {transactions.length} transaksi
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-4xl mb-4">🛒</div>
              <p className="text-muted-foreground">Belum ada transaksi</p>
              <Link href="/dashboard/transaksi/baru">
                <Button className="mt-4 gap-2 bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  Buat Transaksi Pertama
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2 overflow-x-auto">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground truncate">
                        {transaction.nomor_invoice}
                      </p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${transaction.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : transaction.status === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                        {transaction.status === 'completed' ? 'Selesai' : transaction.status === 'cancelled' ? 'Batal' : 'Pending'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:gap-4">
                      <span>{formatDate(new Date(transaction.tanggal_transaksi))}</span>
                      <span>Pembayaran: {transaction.metode_pembayaran}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground">
                      Rp {Number(transaction.grand_total).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/transaksi/${transaction.id}`}>
                      <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                        <Eye className="h-4 w-4" />
                        <span className="hidden sm:inline">Lihat</span>
                      </Button>
                    </Link>
                    <Button size="sm" variant="ghost" className="gap-2">
                      <Printer className="h-4 w-4" />
                      <span className="hidden sm:inline">Cetak</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function Loading() {
  return null
}
