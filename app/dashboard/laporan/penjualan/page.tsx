import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default async function LaporanPenjualanPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch all transactions for current month
  const today = new Date()
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)

  const monthStr = startOfMonth.toISOString().split('T')[0]
  const monthEndStr = endOfMonth.toISOString().split('T')[0]

  const { data: transactions = [] } = await supabase
    .from('transactions')
    .select('*')
    .eq('kasir_id', user.id)
    .gte('created_at', `${monthStr}T00:00:00`)
    .lte('created_at', `${monthEndStr}T23:59:59`)
    .order('created_at', { ascending: false })

  const totalSales = transactions.reduce((sum, t) => sum + Number(t.grand_total || 0), 0)
  const totalDiscount = transactions.reduce((sum, t) => sum + Number(t.diskon || 0), 0)
  const totalTransactions = transactions.length

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/laporan">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Laporan Penjualan Detail</h1>
          <p className="mt-1 text-muted-foreground">
            {startOfMonth.toLocaleDateString('id-ID', {
              year: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Total Penjualan</p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {formatCurrency(totalSales)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Total Transaksi</p>
            <p className="mt-2 text-3xl font-bold text-foreground">{totalTransactions}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-muted-foreground">Total Diskon</p>
            <p className="mt-2 text-3xl font-bold text-destructive">
              -{formatCurrency(totalDiscount)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Transaksi</CardTitle>
          <CardDescription>Detil semua transaksi di bulan ini</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Tidak ada transaksi</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Tanggal</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Invoice</th>
                    <th className="px-4 py-3 text-center font-semibold text-foreground hidden md:table-cell">
                      Metode
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-foreground">Diskon</th>
                    <th className="px-4 py-3 text-right font-semibold text-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-border hover:bg-muted/50">
                      <td className="px-4 py-3 text-foreground">
                        {formatDate(new Date(tx.created_at))}
                      </td>
                      <td className="px-4 py-3 text-foreground font-mono">
                        <Link href={`/dashboard/transaksi/${tx.id}`} className="hover:underline text-primary">
                          {tx.nomor_invoice}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-center text-foreground hidden md:table-cell text-sm">
                        {tx.metode_pembayaran}
                      </td>
                      <td className="px-4 py-3 text-right text-destructive">
                        -{formatCurrency(Number(tx.diskon || 0))}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-foreground">
                        {formatCurrency(Number(tx.grand_total))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
