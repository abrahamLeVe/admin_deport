// components/dashboard/header.tsx
"use client"

import { LogOut, Menu, User } from "lucide-react"

import { logoutAction } from "@/app/login/actions"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type HeaderProps = {
  user: {
    email: string
    role: string
  }
  onOpenMenu: () => void
}

export function Header({ user, onOpenMenu }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-6">
      {/* Izquierda: botón móvil + título */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMenu}
          className="lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="size-5" />
        </Button>
        <h2 className="text-sm font-semibold text-muted-foreground">
          Panel de Administración
        </h2>
      </div>

      {/* Derecha: tema + menú de usuario */}
      <div className="flex items-center gap-2">
        <ModeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" className="gap-2 px-3">
                <User className="size-4" />
                <span className="hidden max-w-[160px] truncate text-sm sm:inline">
                  {user.email}
                </span>
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium">{user.email}</p>
              <p className="text-xs capitalize text-muted-foreground">
                Rol: {user.role}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => logoutAction()}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 size-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}