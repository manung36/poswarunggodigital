export interface Product {
  id: string
  kode_produk: string
  nama: string
  harga_jual: number
  harga_grosir?: number
  stok: number
  satuan: string
  barcode?: string
  gambar_url?: string
  kategori_id?: string
}

export interface CartItem {
  product: Product
  quantity: number
  discountPerItem: number
  subtotal: number
}

export interface Transaction {
  id: string
  nomor_invoice: string
  kasir_id: string
  tanggal_transaksi: string
  subtotal: number
  diskon: number
  pajak: number
  grand_total: number
  metode_pembayaran: string
  status: 'completed' | 'cancelled' | 'pending'
  catatan?: string
  created_at: string
}

export type PaymentMethod = 'tunai' | 'transfer' | 'ewallet' | 'kartu_debit' | 'kartu_kredit' | 'cicilan'

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  tunai: 'Tunai',
  transfer: 'Transfer Bank',
  ewallet: 'E-Wallet (Gopay, OVO, Dana)',
  kartu_debit: 'Kartu Debit',
  kartu_kredit: 'Kartu Kredit',
  cicilan: 'Cicilan',
}
