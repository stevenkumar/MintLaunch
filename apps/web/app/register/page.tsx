import type { ReactNode } from "react";
import AuthForm from "@/components/AuthForm";

export default function RegisterPage(): ReactNode {
  return (
    <main>
      <AuthForm mode="register" />
    </main>
  );
}
