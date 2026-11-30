import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import AuthForm from "../auth-form";

export default async function Page() {
  if (await getUser()) redirect("/home");
  return <AuthForm mode="signup" />;
}
