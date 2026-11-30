// Dentists catalog for ClinicQ Dental Studio
// Data definition for clinical practitioners

export const dentists = [
  {
    slug: "sample-dentist-one",
    name: "SAMPLE Dentist One",
    role: "SAMPLE General Dental Practitioner",
    qualifications: [
      "SAMPLE BDS (Hons) University of Example",
      "SAMPLE MFDS Royal College of Surgeons",
    ],
    registration: "SAMPLE Registration: GDC 000000 (Placeholder)",
    bio: "SAMPLE Bio: First short placeholder paragraph describing clinical scope, patient approach, and background.\n\nSAMPLE Bio: Second short placeholder paragraph outlining areas of professional interest and ongoing study.",
    languages: ["SAMPLE English", "SAMPLE Spanish"],
    servicesOffered: ["checkup", "cleaning"],
    photo: {
      src: "",
      alt: "Photo of the dentist to be added",
    },
    active: true,
    placeholderFields: [
      "name",
      "role",
      "qualifications",
      "registration",
      "bio",
      "languages",
      "servicesOffered",
      "photo",
    ],
  },
  {
    slug: "sample-dentist-two",
    name: "SAMPLE Dentist Two",
    role: "SAMPLE Associate Dentist",
    photo: {
      src: "",
      alt: "Photo of the dentist to be added",
    },
    active: true,
    placeholderFields: [
      "name",
      "role",
      "photo",
    ],
  },
];
