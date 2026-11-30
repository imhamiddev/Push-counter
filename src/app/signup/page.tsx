import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import AuthForm from "../auth/auth-form";

export const metadata: Metadata = { title: "Sign Up" };

export default async function Page() {
  if (await getUser()) redirect("/home");
  return <AuthForm mode="signup" />;
}
