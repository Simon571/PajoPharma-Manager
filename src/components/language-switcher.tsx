"use client"

import * as React from "react"
import { Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// This is a placeholder for a real i18n solution
const changeLanguage = (lang: string, langName: string) => {
  console.log(`Language changed to ${lang}`)
  // In a real app, you'd use a library like next-intl or react-i18next
  // to change the locale and reload the page or update the content.
  // For this prototype, we'll just log to the console.
  alert(`La fonctionnalité de changement de langue est une démo. La langue est définie sur ${langName}.`);
};


export function LanguageSwitcher() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Languages className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Changer de langue</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => changeLanguage('fr', 'Français')}>
          Français
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('en', 'English')}>
          English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('es', 'Español')}>
          Español
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('de', 'Deutsch')}>
          Deutsch
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => changeLanguage('ln', 'Lingála')}>
          Lingála
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}