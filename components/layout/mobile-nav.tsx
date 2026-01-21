'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ShoppingCart, Package, BarChart3, Settings, Home, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface MobileNavProps {
  user: User
}

const menuItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/dashboard/transaksi', label: 'Transaksi', icon: ShoppingCart },
  { href: '/dashboard/produk', label: 'Produk', icon: Package },
  { href: '/dashboard/laporan', label: 'Laporan', icon: BarChart3 },
  { href: '/dashboard/setting', label: 'Pengaturan', icon: Settings },
]

export function MobileNav({ user }: MobileNavProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-border bg-card md:hidden">
      <div className="flex items-center justify-around">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon

          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <Button
                variant="ghost"
                className={cn(
                  'h-16 w-full rounded-none border-b-2 border-transparent transition-all',
                  isActive
                    ? 'border-b-primary text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div className="flex flex-col items-center gap-1">
                  <Icon className="h-5 w-5" />
                  <span className="text-xs">{item.label}</span>
                </div>
              </Button>
            </Link>
          )
        })}
        
        {/* Logout Button - Last Item */}
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="h-16 flex-1 rounded-none border-b-2 border-transparent text-muted-foreground hover:text-destructive"
        >
          <div className="flex flex-col items-center gap-1">
            <LogOut className="h-5 w-5" />
            <span className="text-xs">Keluar</span>
          </div>
        </Button>
      </div>
    </nav>
  )
}
