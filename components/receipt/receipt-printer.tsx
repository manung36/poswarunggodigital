'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Printer } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface ReceiptPrinterProps {
  transaction: {
    nomor_invoice: string
    tanggal_transaksi: string
    subtotal: number
    diskon: number
    pajak: number
    grand_total: number
    metode_pembayaran: string
    catatan?: string
  }
  items: Array<{
    products?: { nama: string; satuan: string }
    qty: number
    harga_satuan: number
    subtotal: number
    diskon_item: number
  }>
  kasirName?: string
}

export function ReceiptPrinter({ transaction, items, kasirName }: ReceiptPrinterProps) {
  const receiptRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    if (!receiptRef.current) return

    const printWindow = window.open('', '', 'width=400,height=600')
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Struk ${transaction.nomor_invoice}</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              margin: 0;
              padding: 10px;
              background: white;
              color: black;
              font-size: 11px;
              line-height: 1.4;
            }
            .receipt {
              width: 80mm;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              margin-bottom: 10px;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
            }
            .store-name {
              font-size: 14px;
              font-weight: bold;
            }
            .invoice-info {
              display: flex;
              justify-content: space-between;
              margin: 5px 0;
              font-size: 10px;
            }
            .items {
              margin: 10px 0;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
            }
            .item-row {
              margin: 3px 0;
              font-size: 10px;
            }
            .item-name {
              font-weight: bold;
            }
            .item-detail {
              display: flex;
              justify-content: space-between;
              font-size: 9px;
            }
            .totals {
              margin: 10px 0;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin: 3px 0;
              font-size: 11px;
            }
            .grand-total {
              font-weight: bold;
              font-size: 12px;
              margin-top: 5px;
            }
            .footer {
              text-align: center;
              margin-top: 10px;
              font-size: 10px;
            }
            .separator {
              text-align: center;
              margin: 5px 0;
              font-size: 12px;
            }
            .notes {
              font-size: 9px;
              margin-top: 10px;
              padding-top: 10px;
              border-top: 1px dashed #000;
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="header">
              <div class="store-name">WARUNG GO DIGITAL</div>
              <div style="font-size: 9px; margin-top: 3px;">Sistem POS Modern</div>
            </div>

            <div class="invoice-info">
              <span>No: ${transaction.nomor_invoice}</span>
            </div>
            <div class="invoice-info">
              <span>Tgl: ${new Date(transaction.tanggal_transaksi).toLocaleDateString('id-ID', {
                year: '2-digit',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}</span>
            </div>
            ${kasirName ? `<div class="invoice-info"><span>Kasir: ${kasirName}</span></div>` : ''}

            <div style="margin: 10px 0; border-bottom: 1px dashed #000;"></div>

            <div class="items">
              ${items
                .map(
                  (item) => `
                <div class="item-row">
                  <div class="item-name">${(item.products as any)?.nama || 'Produk'}</div>
                  <div class="item-detail">
                    <span>${item.qty}x ${formatCurrency(Number(item.harga_satuan))}</span>
                    <span>${formatCurrency(Number(item.subtotal))}</span>
                  </div>
                  ${
                    Number(item.diskon_item) > 0
                      ? `<div class="item-detail" style="color: red;">
                    <span>Diskon:</span>
                    <span>-${formatCurrency(Number(item.diskon_item))}</span>
                  </div>`
                      : ''
                  }
                </div>
              `
                )
                .join('')}
            </div>

            <div class="totals">
              <div class="total-row">
                <span>Subtotal:</span>
                <span>${formatCurrency(transaction.subtotal)}</span>
              </div>
              ${
                Number(transaction.diskon) > 0
                  ? `<div class="total-row">
                <span>Diskon:</span>
                <span style="color: red;">-${formatCurrency(transaction.diskon)}</span>
              </div>`
                  : ''
              }
              ${
                Number(transaction.pajak) > 0
                  ? `<div class="total-row">
                <span>PPN (10%):</span>
                <span>${formatCurrency(transaction.pajak)}</span>
              </div>`
                  : ''
              }
              <div class="total-row grand-total" style="border-top: 1px dashed #000; padding-top: 5px;">
                <span>TOTAL:</span>
                <span>${formatCurrency(transaction.grand_total)}</span>
              </div>
            </div>

            <div class="total-row" style="margin-top: 10px;">
              <span>Pembayaran:</span>
              <span>${transaction.metode_pembayaran}</span>
            </div>

            ${
              transaction.catatan
                ? `<div class="notes">Catatan: ${transaction.catatan}</div>`
                : ''
            }

            <div class="footer" style="margin-top: 20px;">
              <div class="separator">~ TERIMA KASIH ~</div>
              <div style="font-size: 9px; margin-top: 10px;">Silakan kembali lagi!</div>
            </div>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <Button onClick={handlePrint} className="gap-2 bg-transparent" variant="outline">
      <Printer className="h-4 w-4" />
      Cetak Struk
    </Button>
  )
}
