import { dentists } from "@/content/dentists";
import { getServiceBySlug } from "@/lib/services";

/**
 * Resolves servicesOffered slugs to full service objects from lib/services.js.
 * Unknown slugs are skipped with a console warning in development.
 */
function resolveDentistServices(dentist) {
  if (!dentist) return undefined;

  let resolvedServices = [];
  if (Array.isArray(dentist.servicesOffered)) {
    resolvedServices = dentist.servicesOffered
      .map((slug) => {
        const service = getServiceBySlug(slug);
        if (!service && process.env.NODE_ENV !== "production") {
          console.warn(
            `[lib/dentists] Unknown service slug "${slug}" referenced by dentist "${dentist.name || dentist.slug}". Skipping.`
          );
        }
        return service;
      })
      .filter(Boolean);
  }

  return {
    ...dentist,
    resolvedServices,
  };
}

/**
 * Returns all active dentists with resolved servicesOffered.
 */
export function getActiveDentists() {
  return dentists
    .filter((dentist) => Boolean(dentist.active))
    .map(resolveDentistServices);
}

/**
 * Returns a dentist matching the given slug with resolved servicesOffered.
 */
export function getDentistBySlug(slug) {
  if (!slug) return undefined;
  const dentist = dentists.find((d) => d.slug === slug);
  if (!dentist) return undefined;
  return resolveDentistServices(dentist);
}
