// Placeholder detection script for ClinicQ content
// Scans content definitions and warns about any placeholder/SAMPLE fields without failing the build.

import { services } from "../content/services.js";
import { dentists } from "../content/dentists.js";

function checkPlaceholders() {
  console.log("\n--- Checking content for placeholder fields ---");

  let totalPlaceholders = 0;

  // 1. Check services
  const servicesWithPlaceholders = services.filter(
    (s) => Array.isArray(s.placeholderFields) && s.placeholderFields.length > 0
  );

  if (servicesWithPlaceholders.length > 0) {
    console.warn("\n[WARNING] Placeholders detected in content/services.js:");
    for (const service of servicesWithPlaceholders) {
      totalPlaceholders += service.placeholderFields.length;
      console.warn(
        `  - Service "${service.name || service.slug}" (slug: ${service.slug}): fields [${service.placeholderFields.join(", ")}]`
      );
    }
  }

  // 2. Check dentists
  const dentistsWithPlaceholders = dentists.filter(
    (d) => Array.isArray(d.placeholderFields) && d.placeholderFields.length > 0
  );

  if (dentistsWithPlaceholders.length > 0) {
    console.warn("\n[WARNING] Placeholders detected in content/dentists.js:");
    for (const dentist of dentistsWithPlaceholders) {
      totalPlaceholders += dentist.placeholderFields.length;
      console.warn(
        `  - Dentist "${dentist.name || dentist.slug}" (slug: ${dentist.slug}): fields [${dentist.placeholderFields.join(", ")}]`
      );
    }
  }

  if (totalPlaceholders === 0) {
    console.log("No placeholder fields detected.\n");
  } else {
    console.warn(`\nTotal placeholder fields requiring real clinic data: ${totalPlaceholders}\n`);
  }

  // Always succeed; do not fail the build
  process.exitCode = 0;
}

checkPlaceholders();
