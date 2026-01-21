import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { formatDate, formatCurrency } from '@/lib/utils'
import { notFound } from 'next/navigation'
import { ReceiptPrinter } from '@/components/receipt/receipt-printer'
import { Printer } from 'lucide-react' // Import Printer component

export default async function TransactionDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch transaction
  const { data: transaction } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', params.id)
    .eq('kasir_id', user.id)
    .single()

  if (!transaction) {
    notFound()
  }

  // Fetch transaction items
  const { data: items = [] } = await supabase
    .from('transaction_items')
    .select('*, products:product_id(nama, harga_jual, satuan)')
    .eq('transaction_id', params.id)

  return (
    <div className="space-y-6 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <Link href="/dashboard/transaksi">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Button>
        </Link>
        <ReceiptPrinter transaction={transaction} items={items} kasirName={user?.email} />
      </div>

      {/* Transaction Info */}
      <Card>
        <CardHeader>
          <CardTitle>Detail Transaksi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Nomor Invoice</p>
                <p className="text-lg font-semibold text-foreground">
                  {transaction.nomor_invoice}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tanggal Transaksi</p>
                <p className="font-medium text-foreground">
                  {formatDate(new Date(transaction.tanggal_transaksi))}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <div className="mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                    transaction.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : transaction.status === 'cancelled'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {transaction.status === 'completed' ? 'Selesai' : transaction.status === 'cancelled' ? 'Batal' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Metode Pembayaran</p>
                <p className="font-medium text-foreground">{transaction.metode_pembayaran}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Catatan</p>
                <p className="font-medium text-foreground">
                  {transaction.catatan || '-'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Items */}
      <Card>
        <CardHeader>
          <CardTitle>Detail Barang</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Produk</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">Qty</th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">Harga</th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-border hover:bg-muted/50">
                    <td className="px-4 py-3 text-foreground">
                      {(item.products as any)?.nama || 'Produk Terhapus'}
                    </td>
                    <td className="px-4 py-3 text-center text-foreground">
                      {item.qty} {(item.products as any)?.satuan || 'pcs'}
                    </td>
                    <td className="px-4 py-3 text-right text-foreground">
                      {formatCurrency(Number(item.harga_satuan))}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-foreground">
                      {formatCurrency(Number(item.subtotal) - Number(item.diskon_item || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-6 space-y-3 border-t border-border pt-6">
            <div className="flex justify-end gap-12">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="w-40 text-right font-medium">
                {formatCurrency(Number(transaction.subtotal))}
              </span>
            </div>
            {Number(transaction.diskon) > 0 && (
              <div className="flex justify-end gap-12">
                <span className="text-muted-foreground">Diskon:</span>
                <span className="w-40 text-right font-medium text-destructive">
                  -{formatCurrency(Number(transaction.diskon))}
                </span>
              </div>
            )}
            {Number(transaction.pajak) > 0 && (
              <div className="flex justify-end gap-12">
                <span className="text-muted-foreground">Pajak (PPN):</span>
                <span className="w-40 text-right font-medium">
                  {formatCurrency(Number(transaction.pajak))}
                </span>
              </div>
            )}
            <div className="flex justify-end gap-12 border-t border-border pt-3 text-lg">
              <span className="font-semibold">Total:</span>
              <span className="w-40 text-right font-bold text-primary">
                {formatCurrency(Number(transaction.grand_total))}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
