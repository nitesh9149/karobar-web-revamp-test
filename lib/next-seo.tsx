import { NextSeo as BaseNextSeo, NextSeoProps } from "next-seo";
import { useTranslation } from "./next-i18next";

function NextSeo({ title, ...rest }: NextSeoProps & { title: string }) {
  const { t } = useTranslation();
  return <BaseNextSeo {...rest} title={t(title)} />;
}

export * from "next-seo";
export { NextSeo };
