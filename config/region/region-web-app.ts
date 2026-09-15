// Nepal and Bangladesh share one backend, so a user can authenticate on the
// other region's web app. This maps those regions to their country and web app
// URL so such users can be sent to their own region. Other regions have their
// own backend and don't need this.
type RegionWebApp = { countryCode: string; url: string };

const REGION_WEB_APPS: Record<string, RegionWebApp> = {
  nepal: { countryCode: "np", url: "https://my.karobarapp.com" },
  bangladesh: { countryCode: "bd", url: "https://my.karbarapp.com" },
};

const currentRegionWebApp: RegionWebApp | undefined =
  REGION_WEB_APPS[process.env.NEXT_PUBLIC_REGION?.trim() ?? ""];

/**
 * Returns the web app URL of the user's own region when the user's country
 * doesn't belong to the current region, otherwise null.
 */
function getOtherRegionWebAppUrl(userCountryCode?: string | null) {
  const countryCode = userCountryCode?.toLowerCase();

  if (
    !countryCode ||
    !currentRegionWebApp ||
    countryCode === currentRegionWebApp.countryCode
  ) {
    return null;
  }

  const userRegionWebApp = Object.values(REGION_WEB_APPS).find(
    (webApp) => webApp.countryCode === countryCode,
  );

  return userRegionWebApp?.url ?? null;
}

export { getOtherRegionWebAppUrl };
