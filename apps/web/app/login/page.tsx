import type { ReactNode } from "react";
import AuthForm from "@/components/AuthForm";

export default function LoginPage(): ReactNode {
  return (
    <main>
      <AuthForm mode="login" />
    </main>
  );
}
