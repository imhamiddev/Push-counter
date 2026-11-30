import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import PushClient from "./push-client";

export default async function Page() {
  if (!(await getUser())) redirect("/login");
  return <PushClient />;
}
