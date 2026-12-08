"use client";

import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { LoginForm } from "./login-form";

export function PublicLogin() {
  return (
    <FormDialog
      title="Inicia sesión"
      trigger={
        <Button className="h-10 shrink-0 gap-2 rounded-full px-4 shadow-sm sm:px-5">
          <LogIn aria-hidden="true" className="size-4" /> Login
        </Button>
      }
    >
      <LoginForm />
    </FormDialog>
  );
}
