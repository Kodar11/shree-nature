/**
 * District suggestions for the checkout address form.
 *
 * Only Maharashtra (where operations start) is listed for now — its 36
 * districts. For other states the district is filled from the PIN code
 * lookup or typed by the customer; the field always accepts free text.
 * Renamed districts list the new official name with the older name in
 * brackets so either can be searched (India Post data may still use the old one).
 */
export const DISTRICTS_BY_STATE: Partial<Record<string, readonly string[]>> = {
  Maharashtra: [
    "Ahilyanagar (Ahmednagar)", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur",
    "Chhatrapati Sambhajinagar (Aurangabad)", "Dharashiv (Osmanabad)", "Dhule", "Gadchiroli", "Gondia",
    "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded",
    "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara",
    "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal",
  ],
};
