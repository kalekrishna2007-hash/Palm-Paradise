import { z } from "zod";
import { todayStr, isRealDate } from "./dates";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const clean = (v: string) => v.replace(/[\u0000-\u001f\u007f]/g, "").trim();

export const bookingSchema = z
  .object({
    banquet_id: z.number().int().positive(),
    customer_name: z.string().transform(clean).pipe(z.string().min(2, "Please enter your full name").max(100)),
    phone: z
      .string()
      .transform(clean)
      .pipe(
        z
          .string()
          .min(6, "Please enter a valid phone number")
          .max(20)
          .regex(/^[+()\-\s\d]+$/, "Please enter a valid phone number")
      ),
    email: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? clean(v) : ""))
      .pipe(z.string().max(120))
      .pipe(z.string().email("Please enter a valid email address").or(z.literal(""))),
    event_type: z.string().transform(clean).pipe(z.string().min(2, "Please select an event type").max(80)),
    event_date: z
      .string()
      .regex(datePattern, "Please choose a valid date")
      .refine(isRealDate, "Please choose a valid date")
      .refine((d) => d >= todayStr(), "The event date must be today or a future date"),
    guest_count: z
      .number({
        required_error: "Please enter the number of guests",
        invalid_type_error: "Please enter the number of guests",
      })
      .int("Please enter a whole number")
      .min(1, "Please enter the number of guests")
      .max(10000, "Please enter a realistic guest count"),
    message: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? clean(v) : ""))
      .pipe(z.string().max(2000, "Please keep your message under 2000 characters")),
  })
  .strict();

export type BookingInput = z.infer<typeof bookingSchema>;

/**
 * A hall photo is either a hosted image (https://… — what uploads produce) or
 * a site-relative asset path (/images/… — what the seeded halls use). Both are
 * valid, so requiring an absolute URL would reject a hall that was saved
 * without touching its photography.
 */
const imageRef = z
  .string()
  .transform(clean)
  .pipe(
    z
      .string()
      .max(500, "Image links must be under 500 characters")
      .refine(
        (v) => /^https:\/\/\S+$/i.test(v) || /^\/\S*$/.test(v),
        "Each image must be an https:// URL or a site-relative /images/… path"
      )
  );

export const banquetUpdateSchema = z
  .object({
    name: z.string().transform(clean).pipe(z.string().min(2).max(120)),
    description: z.string().transform(clean).pipe(z.string().min(10).max(3000)),
    capacity: z.string().transform(clean).pipe(z.string().min(1).max(80)),
    seating: z.array(z.string().transform(clean).pipe(z.string().min(1).max(120))).max(12),
    facilities: z.array(z.string().transform(clean).pipe(z.string().min(1).max(120))).max(20),
    suitable_events: z.array(z.string().transform(clean).pipe(z.string().min(1).max(120))).max(20),
    images: z.array(imageRef).max(24),
    active: z.boolean(),
  })
  .strict();

export type BanquetUpdateInput = z.infer<typeof banquetUpdateSchema>;

const optionalHttpsUrl = (label: string, max = 600) =>
  z
    .string()
    .transform(clean)
    .pipe(z.string().max(max, `${label} must be under ${max} characters`))
    .refine((v) => v === "" || /^https:\/\/\S+$/i.test(v), `${label} must start with https://`);

const phoneLike = (label: string) =>
  z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(6, `Please enter a valid ${label}`)
        .max(30, `${label} is too long`)
        .regex(/^[+()\-\s\d]+$/, `Please enter a valid ${label}`)
    );

export const storeSettingsSchema = z
  .object({
    name: z.string().transform(clean).pipe(z.string().min(2, "Please enter the store name").max(80)),
    tagline: z.string().transform(clean).pipe(z.string().min(2, "Please enter the tagline").max(160)),
    description: z
      .string()
      .transform(clean)
      .pipe(z.string().min(10, "Please write a short description").max(600, "Please keep the description under 600 characters")),
    address: z.string().transform(clean).pipe(z.string().min(5, "Please enter the address").max(300)),
    phone: phoneLike("phone number"),
    email: z
      .string()
      .transform(clean)
      .pipe(z.string().max(120).email("Please enter a valid email address")),
    whatsapp: z
      .string()
      .transform(clean)
      .pipe(z.string().max(30))
      .refine((v) => v === "" || /^[+()\-\s\d]{6,30}$/.test(v), "Please enter a valid WhatsApp number"),
    hours: z.string().transform(clean).pipe(z.string().max(120)),
    mapUrl: optionalHttpsUrl("Map link"),
    social: z
      .object({
        instagram: optionalHttpsUrl("Instagram link"),
        facebook: optionalHttpsUrl("Facebook link"),
        youtube: optionalHttpsUrl("YouTube link"),
        twitter: optionalHttpsUrl("X / Twitter link"),
      })
      .strict(),
  })
  .strict();

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;

export const credentialsSchema = z
  .object({
    current_password: z.string().min(1, "Please enter your current password").max(200),
    username: z
      .string()
      .transform(clean)
      .pipe(
        z
          .string()
          .min(3, "The username must be at least 3 characters")
          .max(60)
          .regex(/^[A-Za-z0-9._@-]+$/, "Use letters, numbers, dots, underscores, @ or - only")
      ),
    new_password: z.string().min(8, "The new password must be at least 8 characters").max(200),
    confirm_password: z.string().min(8, "Please repeat the new password").max(200),
  })
  .strict()
  .refine((d) => d.new_password === d.confirm_password, {
    message: "The two passwords do not match",
    path: ["confirm_password"],
  });

export type CredentialsInput = z.infer<typeof credentialsSchema>;

export const reviewSchema = z
  .object({
    customer_name: z.string().transform(clean).pipe(z.string().min(2, "Please enter your name").max(80)),
    rating: z
      .number({ required_error: "Please select a rating", invalid_type_error: "Please select a rating" })
      .int("Please select a valid rating")
      .min(1, "Please select a rating")
      .max(5, "Please select a valid rating"),
    event_type: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? clean(v) : ""))
      .pipe(z.string().max(80, "Please keep the event type short")),
    comment: z
      .string()
      .transform(clean)
      .pipe(z.string().min(10, "Please write at least a short review").max(1000, "Please keep your review under 1000 characters")),
  })
  .strict();

export type ReviewInput = z.infer<typeof reviewSchema>;

export const offlineBookingSchema = z
  .object({
    banquet_id: z.number().int().positive(),
    event_date: z
      .string()
      .regex(datePattern, "Please choose a valid date")
      .refine(isRealDate, "Please choose a valid date")
      .refine((d) => d >= todayStr(), "The event date must be today or a future date"),
    event_type: z.string().transform(clean).pipe(z.string().min(2, "Please select an event type").max(80)),
    customer_name: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? clean(v) : ""))
      .pipe(z.string().max(100, "Please keep the name under 100 characters")),
    guest_count: z
      .number()
      .int("Please enter a whole number")
      .min(0, "Guest count cannot be negative")
      .max(10000, "Please enter a realistic guest count")
      .optional()
      .or(z.literal(0)),
    notes: z
      .string()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? clean(v) : ""))
      .pipe(z.string().max(2000, "Please keep the notes under 2000 characters")),
  })
  .strict();

export type OfflineBookingInput = z.infer<typeof offlineBookingSchema>;

export function formatZodError(error: z.ZodError): string {
  return error.errors[0]?.message ?? "Invalid input";
}