// Pendaftaran terbuka secara bawaan; REGISTRATION_OPEN=0 mengembalikan mode undangan.
export const registrationOpen = () => process.env.REGISTRATION_OPEN !== "0";
