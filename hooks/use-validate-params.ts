import { useRouter } from "next/router";

export default function useValidateParams({
  name,
  obj,
  fallback,
}: {
  name: string;
  fallback: string;
  obj: Record<string, string>;
}) {
  const router = useRouter();
  const value = router.query[name] as string;
  return Object.values(obj).includes(value) ? value : fallback;
}
