/**
 * Feature entitlement helpers derived from organizationConfigs.
 */

export function isErpEnabledForOrg(orgConfig: any): boolean {
  const allowedFeatures = orgConfig?.allowedFeatures;
  const hasFeature =
    !Array.isArray(allowedFeatures) ||
    allowedFeatures.includes('erp') ||
    allowedFeatures.includes('*') ||
    allowedFeatures.includes('all-access');

  const restrictions = orgConfig?.allowedRestrictions;
  const hasRestriction =
    !restrictions ||
    restrictions.custom_erp_enabled === undefined ||
    restrictions.custom_erp_enabled === true;

  return hasFeature && hasRestriction;
}
