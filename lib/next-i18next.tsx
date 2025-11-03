import { FlatNamespace, KeyPrefix } from "i18next";
import { useTranslation as useBaseTranslation } from "next-i18next";
import {
  FallbackNs,
  UseTranslationOptions,
  UseTranslationResponse,
} from "react-i18next";
import { $Tuple } from "react-i18next/helpers";

function useTranslation<
  Ns extends FlatNamespace | $Tuple<FlatNamespace> | undefined = undefined,
  KPrefix extends KeyPrefix<FallbackNs<Ns>> = undefined,
>(
  ns?: Ns,
  options?: UseTranslationOptions<KPrefix>,
): UseTranslationResponse<FallbackNs<Ns>, KPrefix> {
  return useBaseTranslation(ns, options);
}

export * from "next-i18next";
export { useTranslation };
