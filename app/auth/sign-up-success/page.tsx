import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-secondary/5 to-primary/5 p-4 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <div className="mb-4 text-6xl font-bold text-secondary">✓</div>
            <h1 className="text-2xl font-bold text-foreground">Pendaftaran Berhasil!</h1>
            <p className="mt-2 text-muted-foreground">
              Akun Anda telah dibuat. Silakan cek email untuk verifikasi akun.
            </p>
          </div>

          <Card className="border-secondary/20 bg-secondary/5">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="rounded-lg bg-secondary/10 p-4">
                  <p className="text-sm font-semibold text-foreground">Langkah Berikutnya:</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li>✓ Buka email Anda</li>
                    <li>✓ Klik link konfirmasi</li>
                    <li>✓ Kembali ke aplikasi untuk masuk</li>
                  </ul>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                  Jangan menerima email? Cek folder Spam atau hubungi admin.
                </p>

                <Link href="/auth/login" className="block">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    Kembali ke Masuk
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
