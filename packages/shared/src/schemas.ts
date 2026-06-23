import { z } from "zod";

const optionalMoney = z
  .union([z.number().nonnegative(), z.nan()])
  .optional()
  .transform((value) => (Number.isNaN(value) ? undefined : value));

export const estimateRequestSchema = z.object({
  currentAddress: z.string().trim().min(5, "Current full address is required."),
  destinationAddressOrZip: z.string().trim().min(5, "Destination address or ZIP is required."),
  householdSize: z.number().int().min(1).max(20),
  vehicles: z.number().int().min(0).max(10),
  annualIncome: z.number().nonnegative(),
  housingStatus: z.enum(["renting", "owning", "unknown"]),
  currentMonthlyHousingCost: optionalMoney,
  destinationMonthlyHousingCost: optionalMoney,
  commuteDaysPerWeek: z.number().int().min(0).max(7).optional(),
  oneWayCommuteMiles: z.number().min(0).max(250).optional()
});

export type EstimateRequestInput = z.input<typeof estimateRequestSchema>;
